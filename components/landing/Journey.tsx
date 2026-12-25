"use client";

import Link from "next/link";
import { useRef } from "react";
import { BuildingArt, PlanArt, RoomArt } from "@/components/landing/Art";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const STEPS = [
  {
    n: "01",
    title: "Brief and first sketch",
    body: "Snap the napkin sketch from the client meeting. Sketch to render turns it into a believable image before you've left the café.",
    tools: [{ id: "sketch-to-render", name: "Sketch to render" }],
    art: <BuildingArt mode="sketch" className="h-full w-full text-ink/70" />,
  },
  {
    n: "02",
    title: "Massing and options",
    body: "Screenshot the SketchUp, Revit or Rhino viewport. Get four material options in one run and keep the camera exactly where you set it.",
    tools: [
      { id: "model-to-render", name: "3D model to render" },
      { id: "exterior-render", name: "Exterior render" },
    ],
    art: <BuildingArt mode="render" className="h-full w-full" />,
  },
  {
    n: "03",
    title: "Plans the client can read",
    body: "Turn a line plan into a furnished, coloured presentation plan, so a client sees how the rooms live, not just where the walls are.",
    tools: [{ id: "floor-plan-render", name: "Floor plan render" }],
    art: <PlanArt mode="render" className="h-full w-full" />,
  },
  {
    n: "04",
    title: "Interiors and staging",
    body: "Show the empty shell furnished in three styles. Paint one area to change only the joinery, and leave the rest untouched.",
    tools: [
      { id: "interior-render", name: "Interior render" },
      { id: "virtual-staging", name: "Virtual staging" },
    ],
    art: <RoomArt mode="render" className="h-full w-full" />,
  },
  {
    n: "05",
    title: "The presentation",
    body: "Switch the hero shot to dusk, upscale it for the board, and turn it into a slow camera move for the pitch deck.",
    tools: [
      { id: "image-to-video", name: "Render to video" },
      { id: "upscale", name: "Upscale" },
    ],
    art: <BuildingArt mode="dusk" className="h-full w-full" />,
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
      gsap.to("[data-journey-bar]", { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: () => `+=${distance()}`, scrub: true } });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="workflow" ref={root} className="relative overflow-hidden bg-surface py-20 md:min-h-screen md:py-0">
      <div className="flex h-full flex-col md:min-h-screen md:justify-center">
        <div className="mx-auto w-full max-w-7xl px-5 md:px-10">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-accent">For architects</p>
          <SplitReveal as="h2" text="One project, start to finish, in one studio." className="mt-3 max-w-3xl font-display text-3xl leading-tight text-ink md:text-5xl" />
          <div className="mt-6 hidden h-px w-64 bg-line-strong md:block">
            <div data-journey-bar className="h-full origin-left scale-x-0 bg-accent" />
          </div>
        </div>
        <div ref={track} className="mt-10 flex flex-col gap-6 px-5 md:mt-14 md:w-max md:flex-row md:gap-8 md:pl-10 md:pr-24">
          {STEPS.map((s) => (
            <article key={s.n} data-card className="group flex w-full flex-col overflow-hidden rounded-3xl border border-line bg-bg md:w-[min(560px,44vw)]">
              <div className="relative aspect-[16/10] overflow-hidden bg-surface-2">
                <div data-card-art className="absolute inset-[-8%] transition-transform duration-700 group-hover:scale-[1.03]">
                  {s.art}
                </div>
                <span className="absolute left-4 top-4 rounded-full bg-bg/80 px-3 py-1 font-mono text-xs text-ink backdrop-blur">{s.n}</span>
              </div>
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <h3 className="font-display text-2xl text-ink">{s.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {s.tools.map((t) => (
                    <Link key={t.id} href={`/tools/${t.id}`} className="rounded-full border border-line-strong px-3 py-1 text-xs text-ink-2 transition hover:border-accent hover:text-accent-ink">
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
