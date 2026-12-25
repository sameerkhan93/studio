"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { Canvas, type CanvasHandle, type CanvasMode } from "@/components/workspace/Canvas";
import { SettingsPanel, type Settings } from "@/components/workspace/SettingsPanel";
import { addHistory } from "@/lib/history";
import { compositeMarked, fileToDataUrl, normaliseImage, urlToDataUrl } from "@/lib/image-client";
import { Photo } from "@/components/Photo";
import { GROUP_STYLE } from "@/lib/groups";
import { PHOTOS, photoSrc, TOOL_PHOTO, TRY_SAMPLE } from "@/lib/photos";
import { defaultIncludes, estimateCostUsd, getTool, supportsVariations } from "@/lib/tools";

interface Output {
  kind: "image" | "video";
  url: string;
  mock?: boolean;
  note?: string;
}

interface Run {
  id: string;
  at: number;
  label: string;
  outputs: Output[];
}

type Selection = { kind: "source" } | { kind: "output"; runId: string; index: number };

const POLL_MS = 3000;
const POLL_LIMIT_MS = 10 * 60 * 1000;
const ACCESS_KEY = "morphe-studio-access-code";

export function Workspace({ toolId, accessCodeRequired }: { toolId: string; accessCodeRequired: boolean }) {
  const tool = getTool(toolId)!;
  const canvas = useRef<CanvasHandle>(null);

  const [source, setSource] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings>(() => ({
    style: tool.styles?.[0] ?? "",
    options: Object.fromEntries((tool.options ?? []).map((o) => [o.id, o.choices[0]])),
    includes: defaultIncludes(tool),
    notes: "",
    variations: supportsVariations(tool) ? 2 : 1,
    quality: "draft",
    resolution: "1K",
  }));
  const [accessCode, setAccessCode] = useState("");
  const [runs, setRuns] = useState<Run[]>([]);
  const [selection, setSelection] = useState<Selection>({ kind: "source" });
  const [compare, setCompare] = useState(true);
  const [mode, setMode] = useState<CanvasMode>(tool.mask === "required" ? "paint" : "pan");
  const [brush, setBrush] = useState(40);
  const [zoom, setZoom] = useState(1);
  const [busy, setBusy] = useState(false);
  const [phase, setPhase] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setAccessCode(localStorage.getItem(ACCESS_KEY) ?? "");
    } catch {
      /* ignore */
    }
  }, []);

  const selectedOutput: Output | null =
    selection.kind === "output" ? (runs.find((r) => r.id === selection.runId)?.outputs[selection.index] ?? null) : null;
  const display = selectedOutput ? { kind: selectedOutput.kind, url: selectedOutput.url } : source ? { kind: "image" as const, url: source } : null;
  const showingSource = selection.kind === "source" && Boolean(source);
  const cost = estimateCostUsd(tool, settings.quality, settings.resolution, settings.options, settings.variations);

  const blocker = tool.input?.required && !source
    ? `Upload a ${tool.input.label.toLowerCase()} to start`
    : tool.notesRequired && !settings.notes.trim()
      ? "Add a description to start"
      : null;

  const takeFile = useCallback(async (file: File, target: "source" | "reference") => {
    setError(null);
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setError("Use a PNG, JPG or WebP image.");
      return;
    }
    try {
      const url = await normaliseImage(await fileToDataUrl(file));
      if (target === "source") {
        setSource(url);
        setSelection({ kind: "source" });
      } else setReference(url);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  function headers(): HeadersInit {
    const h: Record<string, string> = { "Content-Type": "application/json" };
    if (accessCode) h["x-access-code"] = accessCode;
    return h;
  }

  async function generate() {
    setError(null);
    if (blocker) return setError(blocker + ".");
    let markedImage: string | undefined;
    if (source && tool.mask && canvas.current?.hasPaint()) {
      markedImage = await compositeMarked(source, canvas.current.mask()!);
    }
    if (tool.mask === "required" && !markedImage) {
      setMode("paint");
      setSelection({ kind: "source" });
      return setError("Paint over the area you want to change, then generate.");
    }

    setBusy(true);
    setPhase("Sending");
    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({
          toolId: tool.id,
          image: source ?? undefined,
          markedImage,
          reference: tool.reference ? (reference ?? undefined) : undefined,
          style: settings.style || undefined,
          options: settings.options,
          includes: settings.includes,
          variations: settings.variations,
          notes: settings.notes || undefined,
          quality: settings.quality,
          resolution: settings.resolution,
        }),
      });
      let state = await res.json();
      if (!res.ok) throw new Error(state.error ?? "Generation failed.");
      const started = Date.now();
      while (state.status !== "COMPLETED") {
        if (state.status === "FAILED") throw new Error(state.error ?? "Generation failed.");
        if (Date.now() - started > POLL_LIMIT_MS) throw new Error("This is taking too long. Try again in a minute.");
        setPhase(state.status === "RUNNING" ? "Rendering" : "In queue");
        await new Promise((r) => setTimeout(r, POLL_MS));
        const poll = await fetch(`/api/jobs/${encodeURIComponent(state.jobId)}`, { headers: headers() });
        state = await poll.json();
        if (!poll.ok && state.status !== "FAILED") throw new Error(state.error ?? "Could not check the job.");
      }
      const outputs = (state.outputs ?? []) as Output[];
      if (!outputs.length) throw new Error("No result came back. Try again.");
      const run: Run = {
        id: crypto.randomUUID(),
        at: Date.now(),
        label: [settings.style, ...Object.values(settings.options)].filter(Boolean).slice(0, 2).join(" · ") || tool.name,
        outputs,
      };
      setRuns((r) => [run, ...r]);
      setSelection({ kind: "output", runId: run.id, index: 0 });
      setMode("pan");
      for (const o of outputs) {
        addHistory({ id: crypto.randomUUID(), toolId: tool.id, toolName: tool.name, kind: o.kind, url: o.url, mock: o.mock, createdAt: Date.now() });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setPhase("");
    }
  }

  async function setOutputAsSource() {
    if (!selectedOutput || selectedOutput.kind !== "image") return;
    try {
      setSource(await urlToDataUrl(selectedOutput.url));
      setSelection({ kind: "source" });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const steps = [
    { label: "Upload", done: !tool.input || Boolean(source) },
    { label: "Set up", done: !blocker },
    { label: "Generate", done: runs.length > 0 },
  ];
  const activeStep = steps.findIndex((s) => !s.done);

  async function trySample() {
    const key = TRY_SAMPLE[tool.id];
    if (!key) return;
    setError(null);
    setPhase("Loading sample photo");
    setBusy(true);
    try {
      const url = await normaliseImage(await urlToDataUrl(photoSrc(PHOTOS[key], 1600)));
      setSource(url);
      setSelection({ kind: "source" });
    } catch {
      setError("Couldn't load the sample photo. Check your connection, or upload your own image.");
    } finally {
      setBusy(false);
    }
  }

  const group = GROUP_STYLE[tool.group];
  const sampleKey = TRY_SAMPLE[tool.id];
  const empty = (
    <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-line bg-surface text-center shadow-lift">
      <div className="relative aspect-[16/8] overflow-hidden">
        <Photo photo={TOOL_PHOTO[tool.id]} width={1200} sizes="512px" className="h-full w-full object-cover" alt="" />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/10 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white" style={{ background: `var(${group.color})` }}>
          {tool.group}
        </span>
      </div>
      <div className="-mt-10 px-7 pb-7">
        <div className="relative mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface shadow-soft" style={{ color: `var(${group.color})` }}>
          <Icon name={tool.id} className="h-7 w-7" />
        </div>
        <h2 className="font-display text-3xl font-light text-ink">{tool.name}</h2>
        <p className="mt-1 text-sm text-muted">{tool.blurb}</p>
        {tool.highlights && (
          <ul className="mx-auto mt-5 max-w-sm space-y-2 text-left text-sm text-ink-2">
            {tool.highlights.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="mt-0.5 shrink-0" style={{ color: `var(${group.color})` }}><Icon name="check" className="h-4 w-4" /></span>
                {h}
              </li>
            ))}
          </ul>
        )}
        {tool.input ? (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <label className="btn-grad inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
              <Icon name="upload" />
              Upload {tool.input.label.toLowerCase()}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) takeFile(f, "source");
                  e.target.value = "";
                }}
              />
            </label>
            {sampleKey && (
              <button type="button" onClick={trySample} className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-bg px-5 py-2.5 text-sm font-medium text-ink transition hover:border-ink-2">
                <Icon name="gallery" className="h-4 w-4" />
                Try a sample photo
              </button>
            )}
          </div>
        ) : (
          <p className="mt-6 text-sm text-accent-ink">Describe your concept in the settings panel, then generate.</p>
        )}
        {tool.input && <p className="mt-3 text-xs text-subtle">or drop it anywhere on the canvas: {tool.input.hint.toLowerCase()}</p>}
      </div>
    </div>
  );

  const toolbarBtn = "flex h-8 items-center gap-1.5 rounded-lg px-2 text-xs text-ink-2 hover:bg-surface-2 hover:text-ink disabled:opacity-40 disabled:hover:bg-transparent";
  const activeBtn = "bg-ink text-bg hover:bg-ink hover:text-bg";

  return (
    <div className="flex h-full flex-col md:flex-row">
      <section className="flex min-h-[60vh] min-w-0 flex-1 flex-col md:min-h-0">
        {/* Top bar */}
        <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-2.5 pl-20 md:pl-4">
          <h1 className="text-sm font-semibold text-ink">{tool.name}</h1>
          <ol className="hidden items-center gap-1 text-xs lg:flex" aria-label="Steps">
            {steps.map((s, i) => (
              <li
                key={s.label}
                className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 ${
                  i === activeStep ? "bg-surface-2 text-ink" : s.done ? "text-accent-ink" : "text-subtle"
                }`}
              >
                <span className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] ${s.done ? "bg-grad text-white" : "border border-line-strong"}`}>
                  {s.done ? "✓" : i + 1}
                </span>
                {s.label}
              </li>
            ))}
          </ol>
          <div className="ml-auto flex flex-wrap items-center gap-0.5">
            {tool.mask && source && (
              <>
                <button type="button" className={`${toolbarBtn} ${mode === "paint" ? activeBtn : ""}`} onClick={() => { setSelection({ kind: "source" }); setMode(mode === "paint" ? "pan" : "paint"); }} aria-pressed={mode === "paint"}>
                  <Icon name="brush" /> Paint
                </button>
                <button type="button" className={`${toolbarBtn} ${mode === "erase" ? activeBtn : ""}`} onClick={() => { setSelection({ kind: "source" }); setMode(mode === "erase" ? "pan" : "erase"); }} aria-pressed={mode === "erase"}>
                  <Icon name="eraser" /> Erase
                </button>
                {(mode === "paint" || mode === "erase") && (
                  <input type="range" min={8} max={160} value={brush} onChange={(e) => setBrush(Number(e.target.value))} aria-label="Brush size" className="mx-1 w-20" />
                )}
                <button type="button" className={toolbarBtn} onClick={() => canvas.current?.clearMask()}>
                  <Icon name="trash" /> Clear
                </button>
                <span className="mx-1 h-5 w-px bg-surface-2" />
              </>
            )}
            <button type="button" className={`${toolbarBtn} ${compare ? activeBtn : ""}`} disabled={!selectedOutput || !source || selectedOutput.kind !== "image"} onClick={() => setCompare((c) => !c)} aria-pressed={compare}>
              <Icon name="compare" /> Compare
            </button>
            <span className="mx-1 h-5 w-px bg-surface-2" />
            <button type="button" className={toolbarBtn} disabled={!display} onClick={() => canvas.current?.zoomBy(1 / 1.25)} aria-label="Zoom out">
              <Icon name="zoom-out" />
            </button>
            <span className="w-11 text-center text-xs tabular-nums text-muted">{Math.round(zoom * 100)}%</span>
            <button type="button" className={toolbarBtn} disabled={!display} onClick={() => canvas.current?.zoomBy(1.25)} aria-label="Zoom in">
              <Icon name="zoom-in" />
            </button>
            <button type="button" className={toolbarBtn} disabled={!display} onClick={() => canvas.current?.fit()} aria-label="Fit to screen">
              <Icon name="fit" />
            </button>
            <span className="mx-1 h-5 w-px bg-surface-2" />
            <button type="button" className={toolbarBtn} disabled={!selectedOutput || selectedOutput.kind !== "image"} onClick={setOutputAsSource}>
              <Icon name="reuse" /> Use as input
            </button>
            <a
              className={`${toolbarBtn} ${!selectedOutput ? "pointer-events-none opacity-40" : ""}`}
              href={selectedOutput?.url ?? "#"}
              download={`morphe-${tool.id}.${selectedOutput?.kind === "video" ? "mp4" : selectedOutput?.url.startsWith("data:image/svg") ? "svg" : "jpg"}`}
              target="_blank"
              rel="noreferrer"
              aria-disabled={!selectedOutput}
            >
              <Icon name="download" /> Download
            </a>
          </div>
        </div>

        {/* Canvas */}
        <div className="relative min-h-0 flex-1">
          <Canvas
            ref={canvas}
            source={source}
            display={display}
            compare={compare}
            mode={showingSource ? mode : "pan"}
            brush={brush}
            onZoomChange={setZoom}
            onDropFile={tool.input ? (f) => takeFile(f, "source") : undefined}
            empty={empty}
            busy={
              busy ? (
                <div className="flex flex-col items-center gap-3 text-ink-2">
                  <div className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
                  <span className="text-sm">{phase}…</span>
                </div>
              ) : undefined
            }
          />
          {error && (
            <div role="alert" className="absolute left-1/2 top-4 z-20 flex max-w-lg -translate-x-1/2 items-start gap-3 rounded-xl border border-red-500/40 bg-bg/95 px-4 py-2.5 text-sm text-red-600 dark:text-red-300 shadow-xl">
              <span className="flex-1">{error}</span>
              <button type="button" onClick={() => setError(null)} className="text-muted hover:text-ink" aria-label="Dismiss">
                ×
              </button>
            </div>
          )}
          {selectedOutput?.note && (
            <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-surface/90 px-3 py-1 text-xs text-accent-ink">
              {selectedOutput.note}
            </div>
          )}
        </div>

        {/* Filmstrip */}
        {(source || runs.length > 0) && (
          <div className="border-t border-line px-3 py-2.5">
            <div className="flex gap-3 overflow-x-auto pb-1" role="listbox" aria-label="Versions">
              {source && (
                <Thumb
                  label="Original"
                  url={source}
                  kind="image"
                  selected={selection.kind === "source"}
                  onClick={() => setSelection({ kind: "source" })}
                />
              )}
              {runs.map((run, ri) => (
                <div key={run.id} className="flex shrink-0 gap-1.5 border-l border-line pl-3">
                  {run.outputs.map((o, i) => (
                    <Thumb
                      key={i}
                      label={i === 0 ? `Run ${runs.length - ri} · ${run.label}` : `#${i + 1}`}
                      url={o.url}
                      kind={o.kind}
                      selected={selection.kind === "output" && selection.runId === run.id && selection.index === i}
                      onClick={() => setSelection({ kind: "output", runId: run.id, index: i })}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="border-t border-line md:w-[340px] md:shrink-0 md:border-l md:border-t-0">
        <SettingsPanel
          tool={tool}
          settings={settings}
          onChange={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          source={source}
          onPickSource={(f) => takeFile(f, "source")}
          onClearSource={() => {
            setSource(null);
            setSelection({ kind: "source" });
          }}
          reference={reference}
          onPickReference={(f) => takeFile(f, "reference")}
          onClearReference={() => setReference(null)}
          accessCodeRequired={accessCodeRequired}
          accessCode={accessCode}
          onAccessCode={(v) => {
            setAccessCode(v);
            try {
              localStorage.setItem(ACCESS_KEY, v);
            } catch {
              /* ignore */
            }
          }}
          cost={cost}
          busy={busy}
          phase={phase}
          canGenerate={!blocker}
          blocker={blocker}
          onGenerate={generate}
        />
      </div>
    </div>
  );
}

function Thumb({ label, url, kind, selected, onClick }: { label: string; url: string; kind: "image" | "video"; selected: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={selected}
      onClick={onClick}
      title={label}
      className={`group w-24 shrink-0 text-left ${selected ? "" : "opacity-80 hover:opacity-100"}`}
    >
      <div className={`overflow-hidden rounded-lg border-2 ${selected ? "border-accent" : "border-line"}`}>
        {kind === "video" ? (
          <video src={url} muted className="aspect-[4/3] w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt={label} className="aspect-[4/3] w-full object-cover" />
        )}
      </div>
      <div className="mt-1 truncate text-[11px] text-muted">{label}</div>
    </button>
  );
}
