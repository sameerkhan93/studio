"use client";

import Link from "next/link";
import { useRef } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { Roll, SplitReveal } from "@/components/landing/Text";

const INPUTS = ["Hand sketches", "SketchUp", "Revit", "Rhino", "Archicad", "Elevations", "Floor plans", "Site photos", "Clay models", "Old renders"];

/** Endless strip of inputs the studio works from (screenshots and exports). */
export function Marquee() {
  const row = [...INPUTS, ...INPUTS];
  return (
    <section aria-label="Works from" className="overflow-hidden border-y border-line bg-bg py-8">
      <p className="mb-5 text-center text-xs uppercase tracking-[0.2em] text-subtle">Works from screenshots and exports of</p>
      <div className="flex w-max marquee-track">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10 pr-10 font-display text-3xl text-ink-2 md:text-5xl">
            {t}
            <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          </span>
        ))}
      </div>
    </section>
  );
}

const AUDIENCES = [
  { title: "Architects", body: "Concept images, material options and client boards from the drawings you already have." },
  { title: "Interior designers", body: "Restyle real rooms, stage empty ones and change one piece without redoing the scene." },
  { title: "Developers and agents", body: "Listing-ready staging, twilight shots and walkthrough clips before the build is finished." },
];

export function Audiences() {
  return (
    <section className="bg-bg py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <SplitReveal as="h2" text="Made for people who draw buildings, and the people who sell them." className="max-w-3xl font-display text-3xl leading-tight text-ink md:text-5xl" />
        <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-3">
          {AUDIENCES.map((a, i) => (
            <div key={a.title} className="group bg-bg p-8 transition-colors duration-500 hover:bg-surface md:p-10">
              <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-6 font-display text-2xl text-ink">{a.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{a.body}</p>
              <span className="mt-8 block h-px w-0 bg-accent transition-all duration-700 group-hover:w-full" />
            </div>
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
    <section ref={root} className="relative overflow-hidden bg-surface pt-24 md:pt-32">
      <div className="mx-auto max-w-7xl px-5 text-center md:px-10">
        <SplitReveal as="h2" text="Your next presentation starts with a sketch." className="mx-auto max-w-4xl font-display text-4xl leading-tight text-ink md:text-6xl" />
        <p className="mx-auto mt-5 max-w-xl text-muted">Open the studio and try every tool now. Demo mode is free and spends nothing.</p>
        <div className="mt-10 flex justify-center" onMouseMove={magnet} onMouseLeave={release}>
          <Link ref={btn} href="/studio" className="roll-host inline-flex h-36 w-36 items-center justify-center rounded-full bg-accent text-sm font-semibold text-on-accent shadow-xl transition-colors hover:bg-accent-hover md:h-44 md:w-44 md:text-base">
            <Roll text="Open studio" />
          </Link>
        </div>
      </div>

      <footer className="mt-24 border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-xs text-subtle md:px-10">
          <span>© {new Date().getFullYear()} MorpheLabs. Morphe Studio.</span>
          <nav className="flex gap-6" aria-label="Footer">
            <Link href="/studio" className="hover:text-ink">Studio</Link>
            <Link href="/results" className="hover:text-ink">My results</Link>
            <a href="https://morphelabs.org" className="hover:text-ink" target="_blank" rel="noreferrer">MorpheLabs</a>
          </nav>
        </div>
        <div data-foot-mark aria-hidden="true" className="flex select-none justify-center overflow-hidden px-2 pb-2 font-display text-[19vw] leading-[0.8] tracking-tight text-transparent" style={{ WebkitTextStroke: "1px var(--line-strong)" }}>
          {"MORPHE".split("").map((c, i) => (
            <span key={i} className="inline-block">{c}</span>
          ))}
        </div>
      </footer>
    </section>
  );
}
