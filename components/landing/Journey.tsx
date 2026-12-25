"use client";

import Link from "next/link";
import { useRef } from "react";
import { PlanArt } from "@/components/landing/Art";
import { Photo } from "@/components/Photo";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const STEPS = [
  {
    n: "01",
    title: "Brief and first sketch",
    body: "Snap the napkin sketch from the client meeting. Sketch to render turns it into a believable image before you've left the café.",
    tools: [{ id: "sketch-to-render", name: "Sketch to render" }],
    art: <Photo photo="drawing" width={1200} sizes="(min-width: 900px) 44vw, 100vw" className="h-full w-full object-cover" />,
    color: "violet",
  },
  {
    n: "02",
    title: "Massing and options",
    body: "Screenshot the SketchUp, Revit or Rhino viewport. Get four material options in one run and keep the camera exactly where you set it.",
    tools: [
      { id: "model-to-render", name: "3D model to render" },
      { id: "exterior-render", name: "Exterior render" },
    ],
    art: <Photo photo="concrete" width={1200} sizes="(min-width: 900px) 44vw, 100vw" className="h-full w-full object-cover" />,
    color: "sky",
  },
  {
    n: "03",
    title: "Plans the client can read",
    body: "Turn a line plan into a furnished, coloured presentation plan, so a client sees how the rooms live, not just where the walls are.",
    tools: [{ id: "floor-plan-render", name: "Floor plan render" }],
    art: <div className="flex h-full w-full items-center justify-center bg-tint-teal p-6"><PlanArt mode="render" className="h-full w-full" /></div>,
    color: "teal",
  },
  {
    n: "04",
    title: "Interiors and staging",
    body: "Show the empty shell furnished in three styles. Paint one area to change only the joinery, and leave the rest untouched.",
    tools: [
      { id: "interior-render", name: "Interior render" },
      { id: "virtual-staging", name: "Virtual staging" },
    ],
    art: <Photo photo="livingNeutral" width={1200} sizes="(min-width: 900px) 44vw, 100vw" className="h-full w-full object-cover" />,
    color: "amber",
  },
  {
    n: "05",
    title: "The presentation",
    body: "Switch the hero shot to dusk, upscale it for the board, and turn it into a slow camera move for the pitch deck.",
    tools: [
      { id: "image-to-video", name: "Render to video" },
      { id: "upscale", name: "Upscale" },
    ],
    art: <Photo photo="duskHouse" width={1200} sizes="(min-width: 900px) 44vw, 100vw" className="h-full w-full object-cover" />,
    color: "coral",
  },
];

/**
 * Original architects section: a pinned, horizontally scrolling walk through
 * a project from first sketch to client presentation. Stacks vertically on phones.
 */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    const tr = track.current;
    if (!el || !tr || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 900px)", () => {
      const distance = () => tr.scrollWidth - window.innerWidth + 80;
      const tween = gsap.to(tr, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: 0.6, pin: true, invalidateOnRefresh: true, anticipatePin: 1 },
      });
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        const art = card.querySelector("[data-card-art]");
        if (art) {
          gsap.fromTo(art, { xPercent: 8 }, { xPercent: -8, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        }
      });
      gsap.utils.toArray<HTMLElement>("[data-card]").forEach((card) => {
        gsap.from(card, { yPercent: 12, rotate: 2, opacity: 0.4, ease: "none", scrollTrigger: { trigger: card, containerAnimation: tween, start: "left 100%", end: "left 60%", scrub: true } });
      });
      gsap.to("[data-journey-bar]", { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="workflow" ref={root} className="relative overflow-hidden bg-surface py-20 md:min-h-screen md:py-0">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-10 h-[60vh] w-[50vw] rounded-full opacity-50 blur-3xl" style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--violet) 18%, transparent), transparent)" }} />
      <div className="flex h-full flex-col md:min-h-screen md:justify-center">
        <div className="mx-auto w-full max-w-7xl px-5 md:px-10">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent"><span className="h-px w-8 bg-grad" />For architects</p>
          <SplitReveal as="h2" text="One project, start to finish, in one studio." className="mt-4 max-w-3xl font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
          <div className="mt-6 hidden h-px w-64 bg-line-strong md:block">
            <div data-journey-bar className="h-full origin-left scale-x-0 bg-grad" />
          </div>
        </div>
        <div ref={track} className="mt-10 flex flex-col gap-6 px-5 md:mt-14 md:w-max md:flex-row md:gap-8 md:pl-10 md:pr-24">
          {STEPS.map((s) => (
            <article key={s.n} data-card className="group flex w-full flex-col overflow-hidden rounded-[28px] border border-line bg-bg shadow-soft transition-shadow duration-500 hover:shadow-lift md:w-[min(560px,44vw)]">
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                <div data-card-art className="absolute inset-[-8%] transition-transform duration-700 group-hover:scale-[1.03]">
                  {s.art}
                </div>
                <span className="absolute left-4 top-4 rounded-full px-3 py-1 font-mono text-xs font-semibold text-white shadow" style={{ background: `var(--${s.color})` }}>{s.n}</span>
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <h3 className="font-display text-[1.75rem] leading-tight text-ink">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {s.tools.map((t) => (
                    <Link key={t.id} href={`/tools/${t.id}`} className="rounded-full border border-line-strong px-3.5 py-1.5 text-xs font-medium text-ink-2 transition hover:border-transparent hover:bg-ink hover:text-bg">
                      {t.name} →
                    </Link>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
