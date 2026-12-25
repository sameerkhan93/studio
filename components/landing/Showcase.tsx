"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BuildingArt, PlanArt, RoomArt } from "@/components/landing/Art";
import { prefersReducedMotion, registerGsap } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const SLIDES = [
  { id: "sketch-to-render", name: "Sketch to render", line: "Lines in, light out. Your proportions stay exactly as drawn.", before: <BuildingArt mode="sketch" className="h-full w-full text-ink/70" />, after: <BuildingArt mode="render" className="h-full w-full" /> },
  { id: "virtual-staging", name: "Virtual staging", line: "Empty rooms furnished at real scale, with shadows that sit on the floor.", before: <RoomArt mode="sketch" className="h-full w-full" />, after: <RoomArt mode="render" className="h-full w-full" /> },
  { id: "floor-plan-render", name: "Floor plan render", line: "Line plans become coloured, furnished presentation plans.", before: <PlanArt mode="sketch" className="h-full w-full" />, after: <PlanArt mode="render" className="h-full w-full" /> },
  { id: "day-to-dusk", name: "Day to dusk", line: "The twilight hero shot, without waiting for twilight.", before: <BuildingArt mode="render" className="h-full w-full" />, after: <BuildingArt mode="dusk" className="h-full w-full" /> },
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
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">Tools</p>
            <SplitReveal as="h2" text="Before, after, and everything you'd pitch." className="mt-3 max-w-2xl font-display text-3xl leading-tight text-ink md:text-5xl" />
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
                className={`group relative flex shrink-0 items-baseline gap-4 border-line py-4 pr-4 text-left transition lg:border-t ${i === active ? "text-ink" : "text-subtle hover:text-ink-2"}`}
              >
                <span className="font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-lg md:text-xl">{sl.name}</span>
                {i === active && (
                  <span className="absolute bottom-0 left-0 hidden h-px w-full bg-line lg:block">
                    <span key={`${active}-${paused}`} className="block h-full origin-left bg-accent" style={{ animation: paused ? "none" : `grow ${AUTO_MS}ms linear forwards` }} />
                  </span>
                )}
              </button>
            ))}
          </nav>

          <div>
            <div
              ref={stage}
              className="relative aspect-[16/10] cursor-ew-resize select-none overflow-hidden rounded-3xl border border-line bg-surface-2"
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
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs text-white">Before</span>
              <span className="absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs text-white">After</span>
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <p className="max-w-lg text-muted">{s.line}</p>
              <Link href={`/tools/${s.id}`} className="rounded-full border border-line-strong px-4 py-2 text-sm text-ink transition hover:border-accent hover:text-accent-ink">
                Try {s.name.toLowerCase()} →
              </Link>
            </div>
            <p className="mt-2 text-xs text-subtle">Illustrations for this page. In the studio you upload your own images.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
