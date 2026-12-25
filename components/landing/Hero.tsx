"use client";

import Link from "next/link";
import { useRef } from "react";
import { BuildingArt } from "@/components/landing/Art";
import { prefersReducedMotion, registerGsap, scrollToId, useIsoLayoutEffect } from "@/components/landing/motion";
import { Roll, SplitReveal } from "@/components/landing/Text";

const STAGES = [
  { n: "01", label: "Sketch", line: "Start from a hand sketch, an elevation or a viewport screenshot." },
  { n: "02", label: "Massing", line: "Your geometry and camera are locked. Nothing moves that you drew." },
  { n: "03", label: "Materials", line: "Concrete, timber, glass and planting, at real scale." },
  { n: "04", label: "Dusk render", line: "Change the light in one click and present it the same day." },
];

/**
 * Pinned hero. Scrolling scrubs one timeline: the drawing traces itself,
 * fills with materials, then turns to dusk while the camera pushes in.
 */
export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = registerGsap();
    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      const draw = el.querySelectorAll<SVGPathElement | SVGCircleElement>(".art-draw");
      if (reduced) {
        gsap.set(".art-fill", { opacity: 1 });
        gsap.set(".art-lines", { opacity: 0.25 });
        gsap.set(".art-grid, .art-dusk", { opacity: 0 });
        gsap.set("[data-stage]", { opacity: 0 });
        gsap.set("[data-stage='3']", { opacity: 1 });
        return;
      }
      gsap.set(draw, { strokeDasharray: 1, strokeDashoffset: 1 });
      gsap.set(".art-fill, .art-dusk", { opacity: 0 });
      gsap.set(".art-grid, .art-lines", { opacity: 1 });
      gsap.set("[data-stage]", { opacity: 0, y: 20 });
      gsap.set("[data-stage='0']", { opacity: 1, y: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=260%", scrub: 0.8, pin: true, anticipatePin: 1 },
      });
      tl.to(draw, { strokeDashoffset: 0, duration: 3, stagger: 0.04 }, 0)
        .to("[data-progress]", { scaleX: 1, duration: 10 }, 0)
        .to("[data-stage='0']", { opacity: 0, y: -20, duration: 0.5 }, 2.6)
        .to("[data-stage='1']", { opacity: 1, y: 0, duration: 0.5 }, 3)
        .to(".art-grid", { opacity: 0, duration: 1 }, 3.2)
        .to(".art-fill", { opacity: 1, duration: 2 }, 3.4)
        .to(".art-lines", { opacity: 0.2, duration: 1.5 }, 4.4)
        .to("[data-stage='1']", { opacity: 0, y: -20, duration: 0.5 }, 5)
        .to("[data-stage='2']", { opacity: 1, y: 0, duration: 0.5 }, 5.4)
        .to("[data-art]", { scale: 1.12, yPercent: -3, duration: 4 }, 5.4)
        .to("[data-stage='2']", { opacity: 0, y: -20, duration: 0.5 }, 7.2)
        .to("[data-stage='3']", { opacity: 1, y: 0, duration: 0.5 }, 7.6)
        .to(".art-dusk", { opacity: 1, duration: 2 }, 7.4)
        .to("[data-wordmark]", { yPercent: -40, opacity: 0.08, duration: 10 }, 0);
    }, el);
    return () => ctx.revert();
  }, []);

  // Intro after the loader: wordmark letters rise, art fades up.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || !ready || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-wordmark] span", { yPercent: 100, duration: 1.4, ease: "expo.out", stagger: 0.05 });
      gsap.from("[data-art]", { opacity: 0, scale: 1.06, duration: 1.6, ease: "expo.out" });
      gsap.from("[data-hero-ui]", { opacity: 0, y: 20, duration: 1, ease: "expo.out", delay: 0.5, stagger: 0.1 });
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section ref={root} className="relative h-screen overflow-hidden bg-bg" aria-label="Morphe Studio">
      <div data-art className="absolute inset-0 flex items-center justify-center text-ink/70 will-change-transform">
        <BuildingArt mode="animated" className="h-full w-full max-w-none object-cover md:h-[92%] md:w-auto" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bg/85 via-transparent to-bg/90" />

      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pb-10 pt-28 md:px-10">
        <div className="max-w-2xl">
          <p data-hero-ui className="mb-4 inline-flex items-center gap-2 rounded-full border border-line-strong bg-bg/60 px-3 py-1 text-xs text-ink-2 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> AI rendering studio for architects
          </p>
          {ready ? (
            <SplitReveal
              as="h1"
              immediate
              delay={0.2}
              text="From sketch to client-ready render, in about a minute."
              className="font-display text-4xl leading-[1.05] tracking-tight text-ink md:text-6xl"
            />
          ) : (
            <h1 className="font-display text-4xl leading-[1.05] tracking-tight text-ink opacity-0 md:text-6xl">
              From sketch to client-ready render, in about a minute.
            </h1>
          )}
          <div data-hero-ui className="mt-7 flex flex-wrap items-center gap-3">
            <Link href="/studio" className="roll-host rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent transition hover:bg-accent-hover">
              <Roll text="Open the studio" />
            </Link>
            <button type="button" onClick={() => scrollToId("workflow")} className="roll-host rounded-full border border-line-strong bg-bg/50 px-6 py-3 text-sm text-ink backdrop-blur hover:border-muted">
              <Roll text="See the workflow" />
            </button>
          </div>
        </div>

        <div className="flex items-end justify-between gap-6">
          <div data-hero-ui className="relative h-24 w-full max-w-sm">
            {STAGES.map((s, i) => (
              <div key={s.n} data-stage={i} className="absolute inset-0" style={{ opacity: i === 0 ? 1 : 0 }}>
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-accent">{s.n}</span>
                  <span className="font-display text-2xl text-ink">{s.label}</span>
                </div>
                <p className="mt-1 text-sm text-muted">{s.line}</p>
              </div>
            ))}
            <div className="absolute -bottom-3 left-0 h-px w-full bg-line-strong">
              <div data-progress className="h-full origin-left scale-x-0 bg-accent" />
            </div>
          </div>
          <button type="button" onClick={() => scrollToId("stats")} data-hero-ui className="hidden flex-col items-center gap-2 text-xs text-muted md:flex" aria-label="Scroll down">
            Scroll
            <span className="block h-12 w-px overflow-hidden bg-line-strong">
              <span className="scroll-cue block h-full w-full bg-ink" />
            </span>
          </button>
        </div>
      </div>

      <div
        data-wordmark
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.18em] z-0 flex select-none justify-center overflow-hidden font-display text-[22vw] leading-none tracking-tight text-ink/10"
      >
        {"MORPHE".split("").map((c, i) => (
          <span key={i} className="inline-block">
            {c}
          </span>
        ))}
      </div>
    </section>
  );
}
