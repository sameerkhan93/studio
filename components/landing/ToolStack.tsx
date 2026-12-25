"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/Photo";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";
import { SplitReveal } from "@/components/landing/Text";
import { GROUP_STYLE } from "@/lib/groups";
import { GROUPS, TOOLS } from "@/lib/tools";

/**
 * Pinned stack of the four tool groups. On wider screens each card slides up
 * over the one before it, which eases back and dims, while its photo settles.
 * On phones, or with reduced motion, the cards simply sit one after another.
 */
export function ToolStack() {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const mm = gsap.matchMedia();
    mm.add("(min-width: 768px)", () => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-stack-card]", el);
      gsap.set(cards.slice(1), { yPercent: 115 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: "[data-stack-stage]", start: "top top", end: `+=${(cards.length - 1) * 90}%`, scrub: 1, pin: true, anticipatePin: 1 },
      });
      cards.forEach((card, i) => {
        if (i === 0) return;
        const prev = cards[i - 1];
        tl.to(card, { yPercent: 0, duration: 1, ease: "power2.out" }, i - 1)
          .fromTo(card.querySelector("[data-stack-img]"), { scale: 1.25 }, { scale: 1, duration: 1.2 }, i - 1)
          .to(prev, { scale: 0.92, yPercent: -4, filter: "brightness(0.7)", duration: 1 }, i - 1);
      });
      tl.to({}, { duration: 0.3 });
    });
    return () => mm.revert();
  }, []);

  return (
    <section id="groups" ref={root} className="relative bg-bg">
      <div className="mx-auto max-w-7xl px-5 pb-10 pt-24 md:px-10 md:pt-32">
        <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.2em] text-accent">
          <span className="h-px w-8 bg-grad" />
          The studio
        </p>
        <SplitReveal as="h2" text="Thirteen tools, four ways to work." className="mt-4 max-w-3xl font-display text-4xl font-light leading-[1.05] text-ink md:text-6xl" />
      </div>
      <div data-stack-stage className="relative md:h-screen md:overflow-hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-24 md:relative md:block md:h-full md:px-10 md:pb-0">
          {GROUPS.map((g, i) => {
            const st = GROUP_STYLE[g];
            const tools = TOOLS.filter((t) => t.group === g);
            return (
              <article
                key={g}
                data-stack-card
                className="relative grid overflow-hidden rounded-[32px] border border-line bg-surface shadow-lift md:absolute md:inset-x-10 md:top-[8vh] md:h-[80vh] md:grid-cols-[1fr_1.15fr]"
                style={{ zIndex: i + 1, transformOrigin: "50% 0%" }}
              >
                <div className="relative z-10 flex flex-col p-7 md:p-12">
                  <span className="inline-flex w-fit items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `var(${st.tint})`, color: `var(${st.color})` }}>
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: `var(${st.color})` }} />
                    {String(i + 1).padStart(2, "0")} / {String(GROUPS.length).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 font-display text-5xl font-light leading-none text-ink md:text-7xl">{g}</h3>
                  <p className="mt-5 max-w-sm text-base leading-relaxed text-muted">{st.tagline}</p>
                  <ul className="mt-8 flex flex-wrap gap-2 md:mt-auto">
                    {tools.map((t) => (
                      <li key={t.id}>
                        <Link
                          href={`/tools/${t.id}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-bg px-3.5 py-2 text-sm text-ink-2 transition hover:-translate-y-0.5 hover:border-transparent hover:text-white"
                          style={{ ["--hover" as string]: `var(${st.color})` }}
                          onMouseEnter={(e) => (e.currentTarget.style.background = `var(${st.color})`)}
                          onMouseLeave={(e) => (e.currentTarget.style.background = "")}
                        >
                          {t.name} <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="relative aspect-[4/3] overflow-hidden md:aspect-auto">
                  <div data-stack-img className="absolute inset-0">
                    <Photo photo={st.photo} width={1600} sizes="(min-width: 768px) 55vw, 100vw" className="h-full w-full object-cover" />
                  </div>
                  <div className="absolute inset-0" style={{ background: `linear-gradient(120deg, color-mix(in oklab, var(${st.color}) 35%, transparent), transparent 55%)`, mixBlendMode: "multiply" }} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
