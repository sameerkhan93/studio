import { fal } from "@fal-ai/client";
import { DEMO_SAMPLES, PHOTOS, photoSrc } from "@/lib/photos";
import type { ModelKey } from "@/lib/tools";

export type JobStatus = "QUEUED" | "RUNNING" | "COMPLETED" | "FAILED";

export interface JobOutput {
  kind: "image" | "video";
  url: string;
  /** Set when the output is a placeholder from mock mode. */
  mock?: boolean;
  note?: string;
}

export interface JobState {
  jobId: string;
  status: JobStatus;
  /** All results; several when variations were asked for. */
  outputs?: JobOutput[];
  error?: string;
}

export interface GenerateRequest {
  model: ModelKey;
  prompt: string;
  /** Data URLs, in the order the prompt refers to them. */
  images: string[];
  resolution: "1K" | "2K" | "4K";
  options: Record<string, string>;
  /** Variations to return (1 to 4); only image-edit and text-to-image models honour it. */
  count?: number;
  /** The tool that asked; mock mode uses it to pick matching sample photos. */
  toolId?: string;
}

export interface Provider {
  name: "mock" | "fal";
  submit(req: GenerateRequest): Promise<JobState>;
  status(jobId: string): Promise<JobState>;
}

export const DEFAULT_MODELS: Record<ModelKey, string> = {
  edit: "fal-ai/nano-banana-2/edit",
  editPro: "fal-ai/nano-banana-pro/edit",
  textToImage: "fal-ai/nano-banana-2",
  upscale: "fal-ai/clarity-upscaler",
  video: "fal-ai/kling-video/v2.5-turbo/pro/image-to-video",
};

const ENV_NAMES: Record<ModelKey, string> = {
  edit: "FAL_MODEL_EDIT",
  editPro: "FAL_MODEL_EDIT_PRO",
  textToImage: "FAL_MODEL_TEXT_TO_IMAGE",
  upscale: "FAL_MODEL_UPSCALE",
  video: "FAL_MODEL_VIDEO",
};

export function endpointFor(model: ModelKey): string {
  return process.env[ENV_NAMES[model]]?.trim() || DEFAULT_MODELS[model];
}

// ---------- job ids ----------
// A job id carries the provider, model key and the provider's request id, so the
// status route never accepts a raw endpoint from the browser.

interface JobToken {
  p: "fal";
  m: ModelKey;
  r: string;
}

export function encodeJobId(t: JobToken): string {
  return Buffer.from(JSON.stringify(t)).toString("base64url");
}

export function decodeJobId(id: string): JobToken | null {
  try {
    const t = JSON.parse(Buffer.from(id, "base64url").toString("utf8"));
    if (t && t.p === "fal" && typeof t.r === "string" && t.m in DEFAULT_MODELS) return t as JobToken;
  } catch {
    /* fall through */
  }
  return null;
}

// ---------- mock provider ----------
// Returns an instant placeholder so the whole app can be used and tested with
// no API key and no spend.

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);
}

const MOCK_TONES = [
  "0.45 0.45 0.2 0 0.05  0.35 0.45 0.15 0 0.03  0.25 0.3 0.2 0 0  0 0 0 1 0",
  "0.3 0.4 0.3 0 0  0.3 0.5 0.3 0 0.02  0.35 0.45 0.4 0 0.06  0 0 0 1 0",
  "0.55 0.35 0.15 0 0.08  0.3 0.4 0.15 0 0.02  0.15 0.25 0.2 0 0  0 0 0 1 0",
  "0.35 0.35 0.35 0 0.02  0.35 0.35 0.35 0 0.02  0.4 0.4 0.45 0 0.05  0 0 0 1 0",
];

export function mockImage(req: Pick<GenerateRequest, "images" | "prompt" | "model">, variant = 0): string {
  const src = req.images[0];
  const label = req.model === "video" ? "MOCK VIDEO (still preview)" : `MOCK RENDER ${variant + 1}`;
  const promptLine = escapeXml(req.prompt.slice(0, 110) + (req.prompt.length > 110 ? "…" : ""));
  const picture = src
    ? `<image href="${src}" x="0" y="0" width="1024" height="768" preserveAspectRatio="xMidYMid slice" filter="url(#tone)"/>`
    : `<rect width="1024" height="768" fill="url(#g)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768" viewBox="0 0 1024 768">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2937"/><stop offset="1" stop-color="#b45309"/></linearGradient>
<filter id="tone"><feColorMatrix type="matrix" values="${MOCK_TONES[variant % MOCK_TONES.length]}"/></filter>
</defs>
${picture}
<rect x="0" y="668" width="1024" height="100" fill="#000" fill-opacity="0.6"/>
<text x="24" y="708" font-family="Arial, sans-serif" font-size="28" font-weight="700" fill="#fbbf24">${label}: add FAL_KEY for real results</text>
<text x="24" y="746" font-family="Arial, sans-serif" font-size="16" fill="#e5e7eb">${promptLine}</text>
</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

export const mockProvider: Provider = {
  name: "mock",
  async submit(req) {
    const count = req.model === "edit" || req.model === "editPro" || req.model === "textToImage" ? clampCount(req.count) : 1;
    const samples = req.toolId ? DEMO_SAMPLES[req.toolId] : undefined;
    if (samples?.length) {
      return {
        jobId: "mock",
        status: "COMPLETED",
        outputs: Array.from({ length: count }, (_, i) => {
          const p = PHOTOS[samples[i % samples.length]];
          const note =
            req.model === "video"
              ? `Demo sample: a still photo by ${p.photographer} on Unsplash, not made from your image. With a fal.ai key this tool returns an MP4.`
              : `Demo sample: a photo by ${p.photographer} on Unsplash, not made from your image. Nothing was spent. Add a fal.ai key for real renders.`;
          return { kind: "image" as const, url: photoSrc(p, 1600), mock: true, note };
        }),
      };
    }
    const note =
      req.model === "video"
        ? "Demo mode shows a still. With a fal.ai key this tool returns an MP4."
        : "Demo mode: no model was called and nothing was spent.";
    return {
      jobId: "mock",
      status: "COMPLETED",
      outputs: Array.from({ length: count }, (_, i) => ({ kind: "image" as const, url: mockImage(req, i), mock: true, note })),
    };
  },
  async status() {
    return { jobId: "mock", status: "FAILED", error: "Mock jobs complete immediately." };
  },
};

// ---------- fal.ai provider ----------

function dataUrlToBlob(dataUrl: string): Blob {
  const m = /^data:([^;,]+)(;base64)?,(.*)$/s.exec(dataUrl);
  if (!m) throw new Error("Image must be a data URL.");
  const bytes = m[2] ? Buffer.from(m[3], "base64") : Buffer.from(decodeURIComponent(m[3]), "utf8");
  return new Blob([bytes], { type: m[1] });
}

export function clampCount(n: number | undefined): number {
  return Math.min(4, Math.max(1, Math.round(n ?? 1)));
}

function buildFalInput(req: GenerateRequest, urls: string[]): Record<string, unknown> {
  switch (req.model) {
    case "edit":
    case "editPro":
      return {
        prompt: req.prompt,
        image_urls: urls,
        num_images: clampCount(req.count),
        resolution: req.resolution,
        output_format: "jpeg",
        aspect_ratio: "auto",
      };
    case "textToImage":
      return {
        prompt: req.prompt,
        num_images: clampCount(req.count),
        resolution: req.resolution,
        output_format: "jpeg",
        aspect_ratio: req.options.aspect ?? "16:9",
      };
    case "upscale":
      return {
        image_url: urls[0],
        prompt: req.prompt,
        upscale_factor: req.options.factor === "4x" ? 4 : 2,
        creativity: 0.3,
        resemblance: 0.7,
      };
    case "video":
      return {
        image_url: urls[0],
        prompt: req.prompt,
        duration: req.options.duration === "10 seconds" ? "10" : "5",
      };
  }
}

/** Pulls every image or video URL out of the fal result shapes we use. */
export function extractOutputs(model: ModelKey, data: unknown): JobOutput[] {
  const d = data as Record<string, any> | null;
  if (!d) return [];
  if (model === "video") {
    const url = d.video?.url;
    return typeof url === "string" ? [{ kind: "video", url }] : [];
  }
  const urls: unknown[] = Array.isArray(d.images) ? d.images.map((i: any) => i?.url) : [d.image?.url];
  return urls.filter((u): u is string => typeof u === "string").map((url) => ({ kind: "image", url }));
}

function mapStatus(s: string): JobStatus {
  if (s === "COMPLETED") return "COMPLETED";
  if (s === "IN_PROGRESS") return "RUNNING";
  return "QUEUED";
}

function errorMessage(e: unknown): string {
  const anyE = e as { body?: { detail?: unknown }; message?: string };
  const detail = anyE?.body?.detail;
  if (Array.isArray(detail)) return detail.map((d: any) => d?.msg ?? String(d)).join("; ");
  if (typeof detail === "string") return detail;
  return anyE?.message ?? "The model provider returned an error.";
}

export function falProvider(key: string): Provider {
  fal.config({ credentials: key });
  return {
    name: "fal",
    async submit(req) {
      const endpoint = endpointFor(req.model);
      try {
        const urls = await Promise.all(req.images.map((img) => fal.storage.upload(dataUrlToBlob(img))));
        const { request_id } = await fal.queue.submit(endpoint, { input: buildFalInput(req, urls) as any });
        return { jobId: encodeJobId({ p: "fal", m: req.model, r: request_id }), status: "QUEUED" };
      } catch (e) {
        return { jobId: "", status: "FAILED", error: errorMessage(e) };
      }
    },
    async status(jobId) {
      const t = decodeJobId(jobId);
      if (!t) return { jobId, status: "FAILED", error: "Unknown job." };
      const endpoint = endpointFor(t.m);
      try {
        const st = await fal.queue.status(endpoint, { requestId: t.r, logs: false });
        const status = mapStatus(st.status);
        if (status !== "COMPLETED") return { jobId, status };
        const result = await fal.queue.result(endpoint, { requestId: t.r });
        const outputs = extractOutputs(t.m, result.data);
        return outputs.length
          ? { jobId, status, outputs }
          : { jobId, status: "FAILED", error: "The model finished but returned no file." };
      } catch (e) {
        return { jobId, status: "FAILED", error: errorMessage(e) };
      }
    },
  };
}

export function getProvider(): Provider {
  const key = process.env.FAL_KEY?.trim();
  return key ? falProvider(key) : mockProvider;
}

export function providerMode(): "mock" | "fal" {
  return process.env.FAL_KEY?.trim() ? "fal" : "mock";
}
