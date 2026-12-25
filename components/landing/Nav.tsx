"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Roll } from "@/components/landing/Text";
import { scrollToId } from "@/components/landing/motion";

const LINKS = [
  { id: "workflow", label: "Workflow" },
  { id: "groups", label: "Tools" },
  { id: "tools", label: "Before and after" },
  { id: "process", label: "How it works" },
];

/** Fixed nav that turns solid after the hero and hides while scrolling down. */
export function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      setHidden(y > 400 && y > last && !open);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${hidden ? "-translate-y-full" : ""} ${
        solid ? "border-b border-line/70 bg-bg/70 backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10">
        <Link href="/" className="roll-host flex items-center gap-2.5 font-display text-xl text-ink">
          <span className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-[10px] bg-grad text-white shadow-[0_6px_18px_-6px_rgb(90_69_245/0.7)]" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round"><path d="M4 20V9l8-5 8 5v11" /><path d="M9 20v-6h6v6" /></svg>
          </span>
          <span><Roll text="Morphe" /> <span className="italic text-muted">Studio</span></span>
        </Link>
        <nav className="hidden items-center gap-8 text-sm text-ink-2 md:flex" aria-label="Sections">
          {LINKS.map((l) => (
            <button key={l.id} type="button" onClick={() => scrollToId(l.id)} className="roll-host hover:text-ink">
              <Roll text={l.label} />
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle compact />
          <Link href="/studio" className="roll-host btn-grad hidden rounded-full px-5 py-2.5 text-sm font-semibold sm:inline-flex">
            <Roll text="Open the studio" />
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} className="flex h-9 w-9 flex-col items-center justify-center gap-1.5 md:hidden" aria-label="Menu" aria-expanded={open}>
            <span className={`h-px w-6 bg-ink transition ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
            <span className={`h-px w-6 bg-ink transition ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-line bg-bg px-5 pb-6 md:hidden">
          {LINKS.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                setOpen(false);
                scrollToId(l.id);
              }}
              className="block w-full py-3 text-left font-display text-2xl text-ink"
            >
              {l.label}
            </button>
          ))}
          <Link href="/studio" className="btn-grad mt-3 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold">
            Open the studio
          </Link>
        </div>
      )}
    </header>
  );
}
