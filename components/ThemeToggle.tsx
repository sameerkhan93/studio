"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";

/**
 * New key for v0.4: earlier builds followed the system setting, which opened
 * dark on dark-mode computers. A fresh key means everyone starts in light once,
 * and the switch remembers their choice from then on.
 */
export const THEME_KEY = "morphe-theme-v2";
type Theme = "light" | "dark";

/** Runs before paint (inlined in <head>). Light unless the person chose dark. */
export const themeBootScript = `(function(){var t="light";try{var s=localStorage.getItem("${THEME_KEY}");if(s==="dark"||s==="light")t=s}catch(e){}document.documentElement.dataset.theme=t})();`;

function currentTheme(): Theme {
  return typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

/**
 * Elegant two-position switch: a frosted track with a sun and a moon, and a
 * gradient knob that glides between them. Where the browser supports view
 * transitions, the new theme spreads out in a circle from the switch.
 */
export function ThemeToggle({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("light");

  useEffect(() => setTheme(currentTheme()), []);

  function apply(next: Theme) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* ignore */
    }
    setTheme(next);
  }

  function flip(e: React.MouseEvent<HTMLButtonElement>) {
    const next: Theme = currentTheme() === "dark" ? "light" : "dark";
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (!doc.startViewTransition || reduced) {
      apply(next);
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    const t = doc.startViewTransition(() => flushSync(() => apply(next)));
    t.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 700, easing: "cubic-bezier(0.65, 0, 0.35, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
  }

  const dark = theme === "dark";
  const size = compact ? "h-8 w-[60px]" : "h-9 w-[68px]";
  const knob = compact ? "h-6 w-6" : "h-7 w-7";
  const shift = compact ? "translate-x-[26px]" : "translate-x-[30px]";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={flip}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      title={dark ? "Light theme" : "Dark theme"}
      className={`group relative inline-flex ${size} shrink-0 items-center rounded-full border border-line bg-surface/70 p-1 shadow-[inset_0_1px_2px_rgb(0_0_0/0.06)] backdrop-blur-md transition-colors duration-500 hover:border-line-strong ${className}`}
    >
      {/* Track icons */}
      <span className="pointer-events-none absolute inset-0 flex items-center justify-between px-[9px] text-subtle" aria-hidden="true">
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 transition-opacity duration-500 ${dark ? "opacity-100" : "opacity-0"}`} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
          <circle cx="12" cy="12" r="3.6" />
          <path d="M12 3v1.6M12 19.4V21M3 12h1.6M19.4 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1" />
        </svg>
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 transition-opacity duration-500 ${dark ? "opacity-0" : "opacity-100"}`} fill="currentColor">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" />
        </svg>
      </span>
      {/* Knob */}
      <span
        className={`relative flex ${knob} items-center justify-center overflow-hidden rounded-full text-white shadow-[0_4px_14px_-2px_rgb(90_69_245/0.6)] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.65,0,0.35,1)] ${dark ? shift : "translate-x-0"}`}
        style={{ background: dark ? "linear-gradient(135deg,#3b2f9e,#8d7dff)" : "linear-gradient(135deg,#ffb347,#f2603f)" }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className={`absolute h-3.5 w-3.5 transition-all duration-500 ${dark ? "rotate-90 scale-50 opacity-0" : "rotate-0 scale-100 opacity-100"}`} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" />
        </svg>
        <svg viewBox="0 0 24 24" className={`absolute h-3.5 w-3.5 transition-all duration-500 ${dark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-50 opacity-0"}`} fill="currentColor">
          <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a7 7 0 1 0 10.5 10.5z" />
        </svg>
      </span>
    </button>
  );
}
