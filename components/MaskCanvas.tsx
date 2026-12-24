"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import { canvasHasPaint, loadImage } from "@/lib/image-client";

export interface MaskHandle {
  canvas: () => HTMLCanvasElement | null;
  hasPaint: () => boolean;
  clear: () => void;
}

/** Shows the image with a canvas on top for painting the area to change. */
export const MaskCanvas = forwardRef<MaskHandle, { src: string }>(function MaskCanvas({ src }, ref) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [brush, setBrush] = useState(40);
  const [erase, setErase] = useState(false);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    let live = true;
    loadImage(src).then((img) => {
      if (!live || !canvas.current) return;
      canvas.current.width = img.naturalWidth;
      canvas.current.height = img.naturalHeight;
      setSize({ w: img.naturalWidth, h: img.naturalHeight });
    });
    return () => {
      live = false;
    };
  }, [src]);

  useImperativeHandle(ref, () => ({
    canvas: () => canvas.current,
    hasPaint: () => (canvas.current ? canvasHasPaint(canvas.current) : false),
    clear: () => {
      const c = canvas.current;
      c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
    },
  }));

  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const c = canvas.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  }

  function stroke(to: { x: number; y: number }) {
    const c = canvas.current!;
    const ctx = c.getContext("2d")!;
    const scale = c.width / c.getBoundingClientRect().width;
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.strokeStyle = "rgba(239, 68, 68, 0.55)";
    ctx.fillStyle = "rgba(239, 68, 68, 0.55)";
    ctx.lineWidth = brush * scale;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const from = last.current ?? to;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    last.current = to;
  }

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-stone-700 bg-stone-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="Image to edit" className="block w-full select-none" draggable={false} />
        <canvas
          ref={canvas}
          aria-label="Paint the area to change"
          className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
          style={size ? undefined : { display: "none" }}
          onPointerDown={(e) => {
            drawing.current = true;
            last.current = null;
            e.currentTarget.setPointerCapture(e.pointerId);
            stroke(point(e));
          }}
          onPointerMove={(e) => drawing.current && stroke(point(e))}
          onPointerUp={() => {
            drawing.current = false;
            last.current = null;
          }}
        />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-stone-300">
        <label className="flex items-center gap-2">
          Brush
          <input type="range" min={8} max={120} value={brush} onChange={(e) => setBrush(Number(e.target.value))} />
        </label>
        <button
          type="button"
          onClick={() => setErase((v) => !v)}
          className={`rounded-md border px-2 py-1 ${erase ? "border-amber-400 text-amber-300" : "border-stone-600"}`}
        >
          {erase ? "Erasing" : "Erase"}
        </button>
        <button
          type="button"
          className="rounded-md border border-stone-600 px-2 py-1"
          onClick={() => {
            const c = canvas.current;
            c?.getContext("2d")?.clearRect(0, 0, c.width, c.height);
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
});
