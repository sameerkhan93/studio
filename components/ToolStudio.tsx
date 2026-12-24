"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BeforeAfter } from "@/components/BeforeAfter";
import { ImageDrop } from "@/components/ImageDrop";
import { MaskCanvas, type MaskHandle } from "@/components/MaskCanvas";
import { addHistory, clearHistory, readHistory, type HistoryItem } from "@/lib/history";
import { compositeMarked, urlToDataUrl } from "@/lib/image-client";
import { estimateCostUsd, getTool, optionValue, TOOLS, type Quality, type Resolution } from "@/lib/tools";

interface JobOutput {
  kind: "image" | "video";
  url: string;
  mock?: boolean;
  note?: string;
}

const POLL_MS = 3000;
const POLL_LIMIT_MS = 10 * 60 * 1000;
const ACCESS_KEY = "morphe-studio-access-code";

export function ToolStudio({ toolId, accessCodeRequired }: { toolId: string; accessCodeRequired: boolean }) {
  const tool = getTool(toolId)!;
  const mask = useRef<MaskHandle>(null);

  const [image, setImage] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [painting, setPainting] = useState(tool.mask === "required");
  const [style, setStyle] = useState(tool.styles?.[0] ?? "");
  const [options, setOptions] = useState<Record<string, string>>(() =>
    Object.fromEntries((tool.options ?? []).map((o) => [o.id, o.choices[0]])),
  );
  const [notes, setNotes] = useState("");
  const [quality, setQuality] = useState<Quality>("draft");
  const [resolution, setResolution] = useState<Resolution>("1K");
  const [accessCode, setAccessCode] = useState("");

  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<JobOutput | null>(null);
  const [resultSource, setResultSource] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    setHistory(readHistory());
    try {
      setAccessCode(localStorage.getItem(ACCESS_KEY) ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  const usesResolution = tool.model === "edit" || tool.model === "textToImage";
  const cost = estimateCostUsd(tool, quality, resolution, options);

  function headers(): HeadersInit {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (accessCode) h["x-access-code"] = accessCode;
    return h;
  }

  async function generate() {
    setError(null);
    if (tool.input?.required && !image) return setError(`Upload a ${tool.input.label.toLowerCase()} first.`);
    if (tool.notesRequired && !notes.trim()) return setError("Describe what you want first.");

    let markedImage: string | undefined;
    if (image && tool.mask && painting && mask.current?.hasPaint()) {
      markedImage = await compositeMarked(image, mask.current.canvas()!);
    }
    if (tool.mask === "required" && !markedImage) return setError("Paint over the area you want to change.");

    setBusy(true);
    setPhase("Sending");
    setResult(null);
    const source = image;
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          toolId: tool.id,
          image: image ?? undefined,
          markedImage,
          reference: tool.reference ? (reference ?? undefined) : undefined,
          style: style || undefined,
          options,
          notes: notes || undefined,
          quality,
          resolution,
        }),
      });
      let state = await res.json();
      if (!res.ok) throw new Error(state.error ?? "Generation failed.");

      const started = Date.now();
      while (state.status !== "COMPLETED") {
        if (state.status === "FAILED") throw new Error(state.error ?? "Generation failed.");
        if (Date.now() - started > POLL_LIMIT_MS) throw new Error("This is taking too long. Try again in a minute.");
        setPhase(state.status === "RUNNING" ? "Rendering" : "Waiting in queue");
        await new Promise((r) => setTimeout(r, POLL_MS));
        const poll = await fetch(`/api/jobs/${encodeURIComponent(state.jobId)}`, { headers: headers() });
        state = await poll.json();
        if (!poll.ok && state.status !== "FAILED") throw new Error(state.error ?? "Could not check the job.");
      }

      const output = state.output as JobOutput;
      setResult(output);
      setResultSource(source);
      setHistory(
        addHistory({
          id: crypto.randomUUID(),
          toolId: tool.id,
          toolName: tool.name,
          kind: output.kind,
          url: output.url,
          mock: output.mock,
          createdAt: Date.now(),
        }),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setPhase("");
    }
  }

  async function reuseResult(url: string) {
    try {
      setImage(await urlToDataUrl(url));
      mask.current?.clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const related = TOOLS.filter((t) => t.id !== tool.id && t.input && t.output === "image").slice(0, 6);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
      {/* Controls */}
      <section className="space-y-5">
        {accessCodeRequired && (
          <label className="block text-sm">
            <span className="mb-1 block font-medium text-stone-200">Access code</span>
            <input
              type="password"
              value={accessCode}
              onChange={(e) => {
                setAccessCode(e.target.value);
                try {
                  localStorage.setItem(ACCESS_KEY, e.target.value);
                } catch {
                  /* ignore */
                }
              }}
              className="w-full rounded-lg border border-stone-600 bg-stone-900 px-3 py-2"
            />
          </label>
        )}

        {tool.input &&
          (image && tool.mask && painting ? (
            <div>
              <div className="mb-1 flex items-center justify-between text-sm">
                <span className="font-medium text-stone-200">Paint the area to change</span>
                <button type="button" className="text-xs text-stone-400 hover:text-stone-200" onClick={() => setImage(null)}>
                  Remove image
                </button>
              </div>
              <MaskCanvas ref={mask} src={image} />
            </div>
          ) : (
            <ImageDrop label={tool.input.label} hint={tool.input.hint} value={image} onChange={setImage} />
          ))}

        {tool.mask === "optional" && image && (
          <label className="flex items-center gap-2 text-sm text-stone-300">
            <input type="checkbox" checked={painting} onChange={(e) => setPainting(e.target.checked)} />
            Only change an area I paint
          </label>
        )}

        {tool.styles && (
          <div>
            <div className="mb-2 text-sm font-medium text-stone-200">Style</div>
            <div className="flex flex-wrap gap-2">
              {tool.styles.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStyle(s)}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    style === s ? "border-amber-400 bg-amber-400/15 text-amber-200" : "border-stone-600 text-stone-300 hover:border-stone-400"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {tool.options?.map((o) => (
          <div key={o.id}>
            <div className="mb-2 text-sm font-medium text-stone-200">{o.label}</div>
            <div className="flex flex-wrap gap-2">
              {o.choices.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setOptions((prev) => ({ ...prev, [o.id]: c }))}
                  className={`rounded-full border px-3 py-1 text-xs ${
                    optionValue(tool, { options }, o.id) === c
                      ? "border-amber-400 bg-amber-400/15 text-amber-200"
                      : "border-stone-600 text-stone-300 hover:border-stone-400"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        ))}

        {tool.reference && (
          <ImageDrop
            compact
            label="Style reference (optional)"
            hint="A photo whose materials and mood you want"
            value={reference}
            onChange={setReference}
          />
        )}

        <label className="block text-sm">
          <span className="mb-1 block font-medium text-stone-200">{tool.notesRequired ? "Description" : "Notes"}</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder={tool.notesPlaceholder}
            className="w-full rounded-lg border border-stone-600 bg-stone-900 px-3 py-2 placeholder:text-stone-500"
          />
        </label>

        {(tool.model === "edit" || usesResolution) && (
          <div className="grid grid-cols-2 gap-3 text-sm">
            {tool.model === "edit" && (
              <label>
                <span className="mb-1 block font-medium text-stone-200">Quality</span>
                <select
                  value={quality}
                  onChange={(e) => setQuality(e.target.value as Quality)}
                  className="w-full rounded-lg border border-stone-600 bg-stone-900 px-2 py-2"
                >
                  <option value="draft">Draft (faster, cheaper)</option>
                  <option value="final">Final (best detail)</option>
                </select>
              </label>
            )}
            {usesResolution && (
              <label>
                <span className="mb-1 block font-medium text-stone-200">Output size</span>
                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value as Resolution)}
                  className="w-full rounded-lg border border-stone-600 bg-stone-900 px-2 py-2"
                >
                  <option value="1K">1K</option>
                  <option value="2K">2K</option>
                  <option value="4K">4K</option>
                </select>
              </label>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={generate}
          disabled={busy}
          className="w-full rounded-xl bg-amber-400 px-4 py-3 font-semibold text-stone-950 transition hover:bg-amber-300 disabled:cursor-wait disabled:opacity-60"
        >
          {busy ? `${phase}…` : tool.output === "video" ? "Make video" : "Generate"}
        </button>
        <p className="text-xs text-stone-500">Estimated model cost: about ${cost.toFixed(2)} per run (list price).</p>
        {error && <p className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">{error}</p>}
      </section>

      {/* Result */}
      <section className="space-y-6">
        <div className="min-h-[320px] rounded-2xl border border-stone-800 bg-stone-900/60 p-4">
          {busy && (
            <div className="flex h-72 flex-col items-center justify-center gap-3 text-stone-400">
              <div className="h-10 w-10 animate-spin rounded-full border-2 border-stone-600 border-t-amber-400" />
              <span className="text-sm">{phase}…</span>
            </div>
          )}
          {!busy && !result && (
            <div className="flex h-72 items-center justify-center text-center text-sm text-stone-500">
              Your result will appear here.
            </div>
          )}
          {!busy && result && (
            <div className="space-y-3">
              {result.kind === "video" ? (
                <video src={result.url} controls autoPlay loop className="w-full rounded-xl" />
              ) : resultSource && tool.input ? (
                <BeforeAfter before={resultSource} after={result.url} />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={result.url} alt="Result" className="w-full rounded-xl" />
              )}
              {result.note && <p className="text-xs text-amber-300/80">{result.note}</p>}
              <div className="flex flex-wrap gap-2 text-sm">
                <a
                  href={result.url}
                  download={`morphe-${tool.id}-${Date.now()}.${result.kind === "video" ? "mp4" : result.mock ? "svg" : "jpg"}`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg border border-stone-600 px-3 py-1.5 hover:border-stone-400"
                >
                  Download
                </a>
                {result.kind === "image" && (
                  <button
                    type="button"
                    onClick={() => reuseResult(result.url)}
                    className="rounded-lg border border-stone-600 px-3 py-1.5 hover:border-stone-400"
                  >
                    Use as new input
                  </button>
                )}
              </div>
              {result.kind === "image" && (
                <div className="flex flex-wrap gap-2 pt-1 text-xs text-stone-400">
                  <span>Continue in:</span>
                  {related.map((t) => (
                    <Link key={t.id} href={`/tools/${t.id}`} className="underline-offset-2 hover:text-stone-200 hover:underline">
                      {t.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {history.length > 0 && (
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-sm font-medium text-stone-300">Recent results (this browser)</h2>
              <button
                type="button"
                className="text-xs text-stone-500 hover:text-stone-300"
                onClick={() => {
                  clearHistory();
                  setHistory([]);
                }}
              >
                Clear
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {history.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  title={`${h.toolName}, ${new Date(h.createdAt).toLocaleString()}`}
                  onClick={() => {
                    setResult({ kind: h.kind, url: h.url, mock: h.mock });
                    setResultSource(null);
                  }}
                  className="overflow-hidden rounded-lg border border-stone-800 hover:border-stone-500"
                >
                  {h.kind === "video" ? (
                    <video src={h.url} muted className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={h.url} alt={h.toolName} className="aspect-[4/3] w-full object-cover" />
                  )}
                </button>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
