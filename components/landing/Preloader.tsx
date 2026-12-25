"use client";

import { useRef, useState } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";

const KEY = "morphe-intro-seen";

/** Grid-lined intro with a counting loader, shown once per browser session. */
export function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(true);

  useIsoLayoutEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen || prefersReducedMotion() || !root.current) {
      setShow(false);
      onDone();
      return;
    }
    const { gsap } = registerGsap();
    const el = root.current;
    const counter = el.querySelector<HTMLElement>("[data-count]")!;
    const state = { v: 0 };
    document.documentElement.style.overflow = "hidden";
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          try {
            sessionStorage.setItem(KEY, "1");
          } catch {
            /* ignore */
          }
          document.documentElement.style.overflow = "";
          setShow(false);
        },
      });
      tl.from("[data-gridline]", { scaleX: 0, scaleY: 0, duration: 1, ease: "expo.inOut", stagger: 0.06 })
        .from("[data-mark] span", { yPercent: 110, duration: 1, ease: "expo.out", stagger: 0.05 }, 0.2)
        .to(state, {
          v: 100,
          duration: 1.6,
          ease: "power2.inOut",
          onUpdate: () => {
            counter.textContent = String(Math.round(state.v)).padStart(2, "0");
          },
        }, 0.3)
        .to("[data-bar]", { scaleX: 1, duration: 1.6, ease: "power2.inOut" }, 0.3)
        .from("[data-tag] .reveal-item", { yPercent: 110, duration: 0.9, ease: "expo.out", stagger: 0.06 }, 0.6)
        .add(() => onDone(), 2.0)
        .to(el, { yPercent: -100, duration: 1.1, ease: "expo.inOut" }, 2.0);
    }, el);
    return () => {
      document.documentElement.style.overflow = "";
      ctx.revert();
    };
  }, [onDone]);

  if (!show) return null;
  const tag = "Draw it. See it. Win it.".split(" ");
  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-[#12131a] text-[#f4f3fb]" aria-label="Loading Morphe Studio" role="progressbar">
      {/* Grid lines */}
      {[33.33, 66.66].map((x) => (
        <span key={x} data-gridline className="absolute inset-y-0 w-px origin-top bg-white/10" style={{ left: `${x}%` }} />
      ))}
      {[22, 52, 58, 84].map((y) => (
        <span key={y} data-gridline className="absolute inset-x-0 h-px origin-left bg-white/10" style={{ top: `${y}%` }} />
      ))}
      <div data-mark className="absolute inset-x-0 top-[8%] flex justify-center overflow-hidden font-display text-6xl font-light tracking-[0.18em] md:text-8xl">
        {"MORPHE".split("").map((c, i) => (
          <span key={i} className="inline-block">
            {c}
          </span>
        ))}
      </div>
      <div className="absolute left-1/3 right-1/3 top-[54.5%] h-1 bg-white/15">
        <div data-bar className="h-full origin-left scale-x-0" style={{ background: "linear-gradient(90deg,#8d7dff,#c27dff,#ff8466)" }} />
      </div>
      <div className="absolute inset-x-0 top-[60%] text-center font-mono text-xs text-white/50">
        <span data-count>00</span>%
      </div>
      <p data-tag className="absolute inset-x-0 top-[90%] text-center text-sm text-white/80">
        {tag.map((w, i) => (
          <span key={i} className="reveal-mask">
            <span className="reveal-item">{w}&nbsp;</span>
          </span>
        ))}
      </p>
    </div>
  );
}
