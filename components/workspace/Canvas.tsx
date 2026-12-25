"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from "react";
import { canvasHasPaint, loadImage } from "@/lib/image-client";

export type CanvasMode = "pan" | "paint" | "erase";

export interface CanvasHandle {
  /** The painted mask, sized to the source image. */
  mask: () => HTMLCanvasElement | null;
  hasPaint: () => boolean;
  clearMask: () => void;
  zoomBy: (factor: number) => void;
  fit: () => void;
}

interface Props {
  /** The source image (data URL). The mask is sized to it. */
  source: string | null;
  /** What to show: the source, a result image or a video. */
  display: { kind: "image" | "video"; url: string } | null;
  /** Show the source on the left of a slider, over the displayed result. */
  compare: boolean;
  mode: CanvasMode;
  brush: number;
  onZoomChange?: (zoom: number) => void;
  onDropFile?: (file: File) => void;
  empty?: React.ReactNode;
  busy?: React.ReactNode;
}

const MIN_ZOOM = 0.05;
const MAX_ZOOM = 8;

export const Canvas = forwardRef<CanvasHandle, Props>(function Canvas(
  { source, display, compare, mode, brush, onZoomChange, onDropFile, empty, busy },
  ref,
) {
  const viewport = useRef<HTMLDivElement>(null);
  const maskEl = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState({ x: 0, y: 0, z: 1 });
  const [split, setSplit] = useState(50);
  const [dragOver, setDragOver] = useState(false);
  const drag = useRef<{ kind: "pan" | "paint" | "split"; sx: number; sy: number; vx: number; vy: number } | null>(null);
  const lastPt = useRef<{ x: number; y: number } | null>(null);

  const showingSource = Boolean(source && display && display.kind === "image" && display.url === source);

  // Measure the displayed media so the stage matches its pixel size.
  useEffect(() => {
    let live = true;
    if (!display) {
      setSize(null);
      return;
    }
    if (display.kind === "video") {
      setSize({ w: 1280, h: 720 });
      return;
    }
    loadImage(display.url)
      .then((img) => live && setSize({ w: img.naturalWidth || 1024, h: img.naturalHeight || 768 }))
      .catch(() => live && setSize({ w: 1024, h: 768 }));
    return () => {
      live = false;
    };
  }, [display]);

  // Size the mask to the source whenever a new source arrives (this clears it).
  useEffect(() => {
    let live = true;
    if (!source) return;
    loadImage(source).then((img) => {
      if (!live || !maskEl.current) return;
      maskEl.current.width = img.naturalWidth;
      maskEl.current.height = img.naturalHeight;
    });
    return () => {
      live = false;
    };
  }, [source]);

  const fit = useCallback(() => {
    const vp = viewport.current;
    if (!vp || !size) return;
    const pad = 48;
    const z = Math.min((vp.clientWidth - pad) / size.w, (vp.clientHeight - pad) / size.h, 1.5);
    setView({ x: 0, y: 0, z: Math.max(MIN_ZOOM, z) });
  }, [size]);

  useEffect(() => fit(), [fit]);
  useEffect(() => {
    const vp = viewport.current;
    if (!vp) return;
    const ro = new ResizeObserver(() => fit());
    ro.observe(vp);
    return () => ro.disconnect();
  }, [fit]);
  useEffect(() => onZoomChange?.(view.z), [view.z, onZoomChange]);

  const zoomBy = useCallback((factor: number) => {
    setView((v) => ({ ...v, z: Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.z * factor)) }));
  }, []);

  useImperativeHandle(ref, () => ({
    mask: () => maskEl.current,
    hasPaint: () => (maskEl.current ? canvasHasPaint(maskEl.current) : false),
    clearMask: () => {
      const c = maskEl.current;
      c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    },
    zoomBy,
    fit,
  }));

  function onWheel(e: React.WheelEvent) {
    if (!size) return;
    const vp = viewport.current!.getBoundingClientRect();
    const factor = Math.exp(-e.deltaY * 0.0015);
    setView((v) => {
      const z = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, v.z * factor));
      // Keep the point under the cursor still.
      const cx = e.clientX - vp.left - vp.width / 2;
      const cy = e.clientY - vp.top - vp.height / 2;
      const k = z / v.z;
      return { z, x: cx - (cx - v.x) * k, y: cy - (cy - v.y) * k };
    });
  }

  function maskPoint(e: React.PointerEvent) {
    const c = maskEl.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  }

  function paintTo(pt: { x: number; y: number }) {
    const c = maskEl.current!;
    const ctx = c.getContext("2d")!;
    const scale = c.width / c.getBoundingClientRect().width;
    ctx.globalCompositeOperation = mode === "erase" ? "destination-out" : "source-over";
    ctx.strokeStyle = "rgba(239, 68, 68, 1)";
    ctx.lineWidth = brush * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const from = lastPt.current ?? pt;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    lastPt.current = pt;
  }

  const canPaint = showingSource && (mode === "paint" || mode === "erase");

  function onPointerDown(e: React.PointerEvent) {
    if (!display) return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const onSplit = (e.target as HTMLElement).dataset.split === "1";
    if (onSplit) {
      drag.current = { kind: "split", sx: e.clientX, sy: e.clientY, vx: 0, vy: 0 };
      return;
    }
    if (canPaint && e.button === 0) {
      drag.current = { kind: "paint", sx: 0, sy: 0, vx: 0, vy: 0 };
      lastPt.current = null;
      paintTo(maskPoint(e));
      return;
    }
    drag.current = { kind: "pan", sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y };
  }

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "pan") setView((v) => ({ ...v, x: d.vx + e.clientX - d.sx, y: d.vy + e.clientY - d.sy }));
    else if (d.kind === "paint") paintTo(maskPoint(e));
    else if (d.kind === "split") {
      const stage = (e.currentTarget as HTMLElement).querySelector("[data-stage]") as HTMLElement | null;
      if (!stage) return;
      const r = stage.getBoundingClientRect();
      setSplit(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
    }
  }

  function onPointerUp() {
    drag.current = null;
    lastPt.current = null;
  }

  const cursor = !display ? "default" : canPaint ? "crosshair" : drag.current?.kind === "pan" ? "grabbing" : "grab";

  return (
    <div
      ref={viewport}
      data-testid="canvas"
      className={`canvas-dots relative h-full w-full select-none overflow-hidden ${dragOver ? "ring-2 ring-inset ring-amber-400" : ""}`}
      style={{ cursor }}
      onWheel={onWheel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDragOver={(e) => {
        if (!onDropFile) return;
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const f = e.dataTransfer.files[0];
        if (f && onDropFile) onDropFile(f);
      }}
    >
      {!display && <div className="absolute inset-0 flex items-center justify-center p-6">{empty}</div>}

      {display && size && (
        <div
          data-stage
          className="absolute left-1/2 top-1/2 shadow-2xl shadow-black/60"
          style={{
            width: size.w,
            height: size.h,
            transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.z})`,
            transformOrigin: "center",
          }}
        >
          {display.kind === "video" ? (
            <video src={display.url} controls autoPlay loop className="h-full w-full bg-black" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={display.url} alt="Canvas" draggable={false} className="pointer-events-none h-full w-full" />
          )}

          {compare && source && !showingSource && display.kind === "image" && (
            <>
              <div className="pointer-events-none absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={source} alt="Before" draggable={false} className="h-full w-full object-fill" />
              </div>
              <div
                data-split="1"
                className="absolute inset-y-0 z-10 w-6 -translate-x-1/2 cursor-ew-resize"
                style={{ left: `${split}%` }}
              >
                <div data-split="1" className="mx-auto h-full w-0.5 bg-white shadow" />
                <div
                  data-split="1"
                  className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-stone-900/80 text-xs text-white"
                  style={{ transform: `translate(-50%, -50%) scale(${1 / view.z})` }}
                >
                  ⇆
                </div>
              </div>
              <span className="pointer-events-none absolute left-3 top-3 rounded bg-black/60 px-2 py-0.5 text-white" style={{ fontSize: 12 / view.z }}>
                Before
              </span>
              <span className="pointer-events-none absolute right-3 top-3 rounded bg-black/60 px-2 py-0.5 text-white" style={{ fontSize: 12 / view.z }}>
                After
              </span>
            </>
          )}
        </div>
      )}

      {/* The mask lives in its own stage so it keeps its paint while results are shown. */}
      {source && (
        <div
          className="pointer-events-none absolute left-1/2 top-1/2"
          style={{
            width: maskEl.current?.width || size?.w || 1,
            height: maskEl.current?.height || size?.h || 1,
            transform: `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) scale(${view.z})`,
            visibility: showingSource ? "visible" : "hidden",
            opacity: 0.5,
          }}
        >
          <canvas ref={maskEl} aria-label="Painted area" className="h-full w-full" />
        </div>
      )}

      {busy && <div className="absolute inset-0 flex items-center justify-center bg-stone-950/60 backdrop-blur-[2px]">{busy}</div>}
    </div>
  );
});
