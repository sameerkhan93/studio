"use client";

import { createElement, useRef } from "react";
import { prefersReducedMotion, registerGsap, useIsoLayoutEffect } from "@/components/landing/motion";

type Tag = "h1" | "h2" | "h3" | "p" | "span" | "div";

/**
 * Splits text into words, each inside a clipping mask, and slides them up
 * in sequence when the block scrolls into view.
 */
export function SplitReveal({
  text,
  as = "p",
  className = "",
  delay = 0,
  stagger = 0.045,
  start = "top 85%",
  immediate = false,
}: {
  text: string;
  as?: Tag;
  className?: string;
  delay?: number;
  stagger?: number;
  start?: string;
  immediate?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const items = el.querySelectorAll<HTMLElement>(".reveal-item");
    const ctx = gsap.context(() => {
      gsap.set(items, { yPercent: 110 });
      gsap.to(items, {
        yPercent: 0,
        duration: 1.1,
        ease: "expo.out",
        stagger,
        delay,
        scrollTrigger: immediate ? undefined : { trigger: el, start, once: true },
      });
    }, el);
    return () => ctx.revert();
  }, [text, delay, stagger, start, immediate]);

  const words = text.split(" ");
  return createElement(
    as,
    { ref, className, "aria-label": text },
    words.map((w, i) => (
      <span key={i} className="reveal-mask" aria-hidden="true">
        <span className="reveal-item">
          {w}
          {i < words.length - 1 ? "\u00a0" : ""}
        </span>
      </span>
    )),
  );
}

/** Letters that roll up to a copy of themselves on hover. Put `roll-host` on the hovered parent. */
export function Roll({ text }: { text: string }) {
  return (
    <span className="roll" aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden="true" style={{ ["--i" as string]: i }}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}

/** Fades and lifts a block into view on scroll. */
export function FadeUp({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", delay, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
    }, el);
    return () => ctx.revert();
  }, [delay]);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
