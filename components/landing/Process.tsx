"use client";

import { useRef } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const STEPS = [
  { title: "Upload what you have", body: "A sketch, a viewport screenshot, a plan or a site photo. Drop it on the canvas." },
  { title: "Direct the look", body: "Pick a style, the light and what to include. Paint an area if only that part should change." },
  { title: "Generate options", body: "Up to four variations per run. Compare each against your original with the slider." },
  { title: "Present", body: "Download in up to 4K, upscale for print, or turn the best one into a short video." },
];

/** Numbered steps whose rules draw in and whose text rises as you scroll. */
export function Process() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-step]").forEach((step) => {
        const tl = gsap.timeline({ scrollTrigger: { trigger: step, start: "top 85%", once: true } });
        tl.from(step.querySelector("[data-step-rule]"), { scaleX: 0, duration: 1.2, ease: "expo.inOut" })
          .from(step.querySelector("[data-step-n]"), { yPercent: 100, duration: 0.9, ease: "expo.out" }, 0.2)
          .from(step.querySelectorAll("[data-step-text]"), { y: 24, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.08 }, 0.3);
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="process" ref={root} className="bg-surface py-24 md:py-32">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:grid-cols-[1fr_1.6fr] md:px-10">
        <div className="md:sticky md:top-28 md:self-start">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent"><span className="h-px w-8 bg-grad" />How it works</p>
          <SplitReveal as="h2" text="Four steps. No render farm." className="mt-4 font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
          <p className="mt-5 max-w-sm text-muted">Every tool works the same way, so once you've used one, you've used them all.</p>
        </div>
        <ol>
          {STEPS.map((s, i) => (
            <li key={s.title} data-step className="relative pb-10 pt-8">
              <span data-step-rule className="absolute inset-x-0 top-0 h-px origin-left bg-line-strong" />
              <div className="grid grid-cols-[64px_1fr] gap-6 md:grid-cols-[120px_1fr]">
                <span className="overflow-hidden">
                  <span data-step-n className="text-grad block font-display text-5xl font-light italic md:text-7xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </span>
                <div>
                  <h3 data-step-text className="font-display text-2xl text-ink md:text-3xl">{s.title}</h3>
                  <p data-step-text className="mt-3 max-w-md text-muted">{s.body}</p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
