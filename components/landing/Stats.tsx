"use client";

import { useRef } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";

const STATS = [
  { value: 13, prefix: "", suffix: "", label: "tools in one studio", decimals: 0 },
  { value: 60, prefix: "~", suffix: "s", label: "for a typical render", decimals: 0 },
  { value: 4, prefix: "", suffix: "", label: "variations in one run", decimals: 0 },
  { value: 0.08, prefix: "$", suffix: "", label: "model cost per draft image", decimals: 2 },
];

/** Count-up figures between rules that draw themselves in. */
export function Stats() {
  const root = useRef<HTMLElement>(null);
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = registerGsap();
    const nums = el.querySelectorAll<HTMLElement>("[data-num]");
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-rule]", { scaleX: 0, duration: 1.4, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      gsap.from("[data-vrule]", { scaleY: 0, duration: 1.2, ease: "expo.inOut", stagger: 0.1, scrollTrigger: { trigger: el, start: "top 80%", once: true } });
      nums.forEach((n) => {
        const target = Number(n.dataset.num);
        const decimals = Number(n.dataset.dec);
        const state = { v: 0 };
        gsap.to(state, {
          v: target,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: el, start: "top 80%", once: true },
          onUpdate: () => {
            n.textContent = state.v.toFixed(decimals);
          },
        });
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="stats" ref={root} className="relative bg-bg py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-[1fr_1.4fr] md:items-end">
          <SplitReveal as="h2" text="The detail stays yours. The hours come back." className="font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
          <SplitReveal
            text="Morphe Studio keeps your geometry, your camera and your intent. It adds the light, the materials and the life, so you spend the afternoon designing instead of waiting on a render farm."
            className="max-w-xl text-base leading-relaxed text-muted md:text-lg"
            stagger={0.012}
          />
        </div>
        <div data-rule className="mt-16 h-px origin-left bg-line-strong" />
        <dl className="grid grid-cols-2 md:grid-cols-4">
          {STATS.map((s, i) => (
            <div key={s.label} className="relative px-1 py-10 md:px-6">
              {i > 0 && <span data-vrule className="absolute left-0 top-6 hidden h-[calc(100%-3rem)] w-px origin-top bg-line md:block" />}
              <dd className="font-display text-5xl font-light text-ink md:text-7xl" style={{ color: `var(${["--violet", "--teal", "--coral", "--amber"][i]})` }}>
                {s.prefix}
                <span data-num={s.value} data-dec={s.decimals}>
                  {s.value.toFixed(s.decimals)}
                </span>
                {s.suffix}
              </dd>
              <dt className="mt-2 text-sm text-muted">{s.label}</dt>
            </div>
          ))}
        </dl>
        <div data-rule className="h-px origin-left bg-line-strong" />
        <p className="mt-4 text-xs text-subtle">Times and costs are typical figures for the default models at list price; they vary by model and size.</p>
      </div>
    </section>
  );
}
