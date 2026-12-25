"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { PlanArt } from "@/components/landing/Art";
import { Photo } from "@/components/Photo";
import { prefersReducedMotion, registerGsap } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const img = "absolute inset-0 h-full w-full object-cover";
const SLIDES = [
  { id: "sketch-to-render", name: "Sketch to render", line: "Lines in, light out. Your proportions stay exactly as drawn.", before: <Photo photo="twoStorey" width={1600} sketch className={img} alt="" />, after: <Photo photo="twoStorey" width={1600} className={img} /> },
  { id: "model-to-render", name: "3D model to render", line: "A plain viewport screenshot becomes a photoreal view from the same camera.", before: <Photo photo="concrete" width={1600} className={`${img} as-clay`} alt="" />, after: <Photo photo="concrete" width={1600} className={img} /> },
  { id: "interior-render", name: "Interior render", line: "From line drawing to a lived-in room, with real materials and daylight.", before: <Photo photo="livingNeutral" width={1600} sketch className={img} alt="" />, after: <Photo photo="livingNeutral" width={1600} className={img} /> },
  { id: "floor-plan-render", name: "Floor plan render", line: "Line plans become coloured, furnished presentation plans.", before: <div className="flex h-full w-full items-center justify-center bg-surface p-8"><PlanArt mode="sketch" className="h-full w-full" /></div>, after: <div className="flex h-full w-full items-center justify-center bg-tint-teal p-8"><PlanArt mode="render" className="h-full w-full" /></div> },
];

const AUTO_MS = 6000;

/** Numbered slider with wipe transitions and a draggable before/after on each slide. */
export function Showcase() {
  const [active, setActive] = useState(0);
  const [split, setSplit] = useState(55);
  const [paused, setPaused] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (paused || prefersReducedMotion()) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % SLIDES.length), AUTO_MS);
    return () => window.clearTimeout(t);
  }, [active, paused]);

  useEffect(() => {
    const el = stage.current?.querySelector<HTMLElement>(`[data-slide="${active}"]`);
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const tween = gsap.fromTo(el, { clipPath: "inset(0 0 0 100%)" }, { clipPath: "inset(0 0 0 0%)", duration: 1.1, ease: "expo.inOut" });
    const sweep = gsap.fromTo({ v: 15 }, { v: 15 }, { v: 55, duration: 1.4, delay: 0.5, ease: "expo.out", onUpdate: function () { setSplit((this.targets()[0] as { v: number }).v); } });
    return () => {
      tween.kill();
      sweep.kill();
    };
  }, [active]);

  function moveSplit(clientX: number) {
    const r = stage.current?.getBoundingClientRect();
    if (!r) return;
    setSplit(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  }

  const s = SLIDES[active];
  return (
    <section id="tools" className="bg-bg py-24 md:py-32" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent"><span className="h-px w-8 bg-grad" />Tools</p>
            <SplitReveal as="h2" text="Before, after, and everything you'd pitch." className="mt-4 max-w-2xl font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
          </div>
          <Link href="/studio" className="text-sm text-ink-2 underline-offset-4 hover:text-accent-ink hover:underline">
            See all 13 tools →
          </Link>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-[280px_1fr]">
          <nav aria-label="Showcase" className="flex gap-2 overflow-x-auto lg:flex-col lg:gap-0">
            {SLIDES.map((sl, i) => (
              <button
                key={sl.id}
                type="button"
                onClick={() => setActive(i)}
                aria-current={i === active}
                className={`group relative flex shrink-0 items-baseline gap-4 rounded-full border border-line px-4 py-2.5 text-left transition lg:rounded-none lg:border-x-0 lg:border-b-0 lg:px-0 lg:py-5 ${i === active ? "bg-ink text-bg lg:bg-transparent lg:text-ink" : "text-subtle hover:text-ink-2"}`}
              >
                <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-lg md:text-2xl">{sl.name}</span>
                {i === active && (
                  <span className="absolute bottom-0 left-0 hidden h-px w-full bg-line lg:block">
                    <span key={`${active}-${paused}`} className="block h-full origin-left bg-grad" style={{ animation: paused ? "none" : `grow ${AUTO_MS}ms linear forwards` }} />
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div>
            <div
              ref={stage}
              className="relative aspect-[16/10] cursor-ew-resize select-none overflow-hidden rounded-[28px] border border-line bg-surface-2 shadow-lift"
              onPointerDown={(e) => {
                dragging.current = true;
                (e.target as Element).setPointerCapture?.(e.pointerId);
                moveSplit(e.clientX);
              }}
              onPointerMove={(e) => dragging.current && moveSplit(e.clientX)}
              onPointerUp={() => (dragging.current = false)}
            >
              {SLIDES.map((sl, i) => (
                <div key={sl.id} data-slide={i} className="absolute inset-0" style={{ visibility: i === active ? "visible" : "hidden" }}>
                  <div className="absolute inset-0">{sl.after}</div>
                  <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}>
                    {sl.before}
                  </div>
                </div>
              ))}
              <div className="pointer-events-none absolute inset-y-0 w-px bg-white shadow" style={{ left: `${split}%` }}>
                <span className="absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-sm text-black shadow-lg">⇆</span>
              </div>
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur">Input</span>
              <span className="absolute right-4 top-4 rounded-full bg-white/85 px-3 py-1 text-xs font-medium text-black backdrop-blur">Render</span>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-lg text-muted">{s.line}</p>
              <Link href={`/tools/${s.id}`} className="btn-grad rounded-full px-5 py-2.5 text-sm font-semibold">
                Try {s.name.toLowerCase()} →
              </Link>
            </div>
            <p className="mt-3 text-xs text-subtle">Example only: the input side is the same Unsplash photo with a filter applied, to show how the comparison works. It is not output from Morphe Studio. In the studio you upload your own images.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
