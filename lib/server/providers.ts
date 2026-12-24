import { fal } from "@fal-ai/client";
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
  output?: JobOutput;
  error?: string;
}

export interface GenerateRequest {
  model: ModelKey;
  prompt: string;
  /** Data URLs, in the order the prompt refers to them. */
  images: string[];
  resolution: "1K" | "2K" | "4K";
  options: Record<string, string>;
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

export function mockImage(req: Pick<GenerateRequest, "images" | "prompt" | "model">): string {
  const src = req.images[0];
  const label = req.model === "video" ? "MOCK VIDEO (still preview)" : "MOCK RENDER";
  const promptLine = escapeXml(req.prompt.slice(0, 110) + (req.prompt.length > 110 ? "…" : ""));
  const picture = src
    ? `<image href="${src}" x="0" y="0" width="1024" height="768" preserveAspectRatio="xMidYMid slice" filter="url(#tone)"/>`
    : `<rect width="1024" height="768" fill="url(#g)"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="768" viewBox="0 0 1024 768">
<defs>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f2937"/><stop offset="1" stop-color="#b45309"/></linearGradient>
<filter id="tone"><feColorMatrix type="matrix" values="0.45 0.45 0.2 0 0.05  0.35 0.45 0.15 0 0.03  0.25 0.3 0.2 0 0  0 0 0 1 0"/></filter>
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
    return {
      jobId: "mock",
      status: "COMPLETED",
      output: {
        kind: "image",
        url: mockImage(req),
        mock: true,
        note:
          req.model === "video"
            ? "Mock mode shows a still. With a fal.ai key this tool returns an MP4."
            : "Mock mode: no model was called and nothing was spent.",
      },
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

function buildFalInput(req: GenerateRequest, urls: string[]): Record<string, unknown> {
  switch (req.model) {
    case "edit":
    case "editPro":
      return {
        prompt: req.prompt,
        image_urls: urls,
        num_images: 1,
        resolution: req.resolution,
        output_format: "jpeg",
        aspect_ratio: "auto",
      };
    case "textToImage":
      return {
        prompt: req.prompt,
        num_images: 1,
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

/** Pulls the first image or video URL out of any fal result shape we use. */
export function extractOutput(model: ModelKey, data: unknown): JobOutput | null {
  const d = data as Record<string, any> | null;
  if (!d) return null;
  if (model === "video") {
    const url = d.video?.url;
    return typeof url === "string" ? { kind: "video", url } : null;
  }
  const url = d.images?.[0]?.url ?? d.image?.url;
  return typeof url === "string" ? { kind: "image", url } : null;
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
        const output = extractOutput(t.m, result.data);
        return output
          ? { jobId, status, output }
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
