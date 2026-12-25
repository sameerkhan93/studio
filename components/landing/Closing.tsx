"use client";

import Link from "next/link";
import { useRef } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { Roll, SplitReveal } from "@/components/landing/Text";
import { Photo } from "@/components/Photo";

const INPUTS = ["Hand sketches", "SketchUp", "Revit", "Rhino", "Archicad", "Elevations", "Floor plans", "Site photos", "Clay models", "Old renders"];

/** Endless strip of inputs the studio works from (screenshots and exports). */
export function Marquee() {
  const row = [...INPUTS, ...INPUTS];
  return (
    <section aria-label="Works from" className="overflow-hidden border-y border-line bg-bg py-8">
      <p className="mb-5 text-center text-xs uppercase tracking-[0.2em] text-subtle">Works from screenshots and exports of</p>
      <div className="flex w-max marquee-track">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 pr-10 font-display text-3xl font-light italic text-ink-2 md:text-6xl">
            {t}
            <span className="h-2.5 w-2.5 rounded-full bg-grad" aria-hidden="true" />
          </span>
        ))}
      </div>
    </section>
  );
}

const AUDIENCES = [
  { title: "Architects", body: "Concept images, material options and client boards from the drawings you already have.", photo: "concrete" as const, color: "--violet" },
  { title: "Interior designers", body: "Restyle real rooms, stage empty ones and change one piece without redoing the scene.", photo: "livingMinimal" as const, color: "--amber" },
  { title: "Developers and agents", body: "Listing-ready staging, twilight shots and walkthrough clips before the build is finished.", photo: "lawnHouse" as const, color: "--teal" },
];

export function Audiences() {
  return (
    <section className="bg-bg py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SplitReveal as="h2" text="Made for people who draw buildings, and the people who sell them." className="max-w-3xl font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {AUDIENCES.map((a, i) => (
            <article key={a.title} className="group overflow-hidden rounded-[28px] border border-line bg-surface shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-[4/3] overflow-hidden">
                <Photo photo={a.photo} width={1200} sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
                <span className="absolute left-4 top-4 rounded-full px-3 py-1 font-mono text-xs font-semibold text-white" style={{ background: `var(${a.color})` }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="p-7 md:p-8">
                <h3 className="font-display text-[1.75rem] leading-tight text-ink">{a.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{a.body}</p>
                <span className="mt-7 block h-[2px] w-10 rounded-full transition-all duration-700 group-hover:w-full" style={{ background: `var(${a.color})` }} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Closing call to action with a magnetic button and a large outlined wordmark footer. */
export function Closing() {
  const btn = useRef<HTMLAnchorElement>(null);
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-close-img]", { yPercent: -12, scale: 1.15 }, { yPercent: 12, scale: 1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from("[data-foot-mark] span", { yPercent: 100, duration: 1.4, ease: "expo.out", stagger: 0.04, scrollTrigger: { trigger: "[data-foot-mark]", start: "top 95%", once: true } });
    }, el);
    return () => ctx.revert();
  }, []);

  function magnet(e: React.MouseEvent) {
    const b = btn.current;
    if (!b || prefersReducedMotion()) return;
    const r = b.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    const { gsap } = registerGsap();
    gsap.to(b, { x: x * 0.3, y: y * 0.3, duration: 0.6, ease: "power3.out" });
  }
  function release() {
    const b = btn.current;
    if (!b) return;
    const { gsap } = registerGsap();
    gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
  }

  return (
    <section ref={root} className="relative overflow-hidden bg-surface">
      <div className="relative isolate overflow-hidden py-28 md:py-40">
        <div data-close-img className="absolute inset-0 -z-10">
          <Photo photo="duskHouse" width={2400} className="h-full w-full object-cover" alt="" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/45 to-black/75" />
        </div>
      <div className="mx-auto max-w-7xl px-5 text-center md:px-10">
        <SplitReveal as="h2" text="Your next presentation starts with a sketch." className="mx-auto max-w-4xl font-display text-5xl font-light leading-[1.02] text-white md:text-7xl" />
        <p className="mx-auto mt-5 max-w-xl text-white/75">Open the studio and try every tool now. Demo mode is free and spends nothing.</p>
        <div className="mt-10 flex justify-center" onMouseMove={magnet} onMouseLeave={release}>
          <Link ref={btn} href="/studio" className="roll-host btn-grad inline-flex h-36 w-36 items-center justify-center rounded-full text-sm font-semibold md:h-44 md:w-44 md:text-base">
            <Roll text="Open studio" />
          </Link>
        </div>
      </div>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-subtle md:px-10">
          <span>© {new Date().getFullYear()} MorpheLabs. Morphe Studio.</span>
          <nav className="flex gap-6" aria-label="Footer">
            <Link href="/studio" className="hover:text-ink">Studio</Link>
            <Link href="/results" className="hover:text-ink">My results</Link>
            <a href="https://morphelabs.org" className="hover:text-ink" target="_blank" rel="noreferrer">MorpheLabs</a>
            <a href="https://github.com/sameerkhan93/studio/blob/main/CREDITS.md" className="hover:text-ink" target="_blank" rel="noreferrer">Photo credits (Unsplash)</a>
          </nav>
        </div>
        <div data-foot-mark aria-hidden="true" className="flex select-none justify-center overflow-hidden px-2 pb-2 font-display text-[19vw] leading-[0.8] font-light text-grad">
          {"MORPHE".split("").map((c, i) => (
            <span key={i} className="inline-block">{c}</span>
          ))}
        </div>
      </footer>
    </section>
  );
}
