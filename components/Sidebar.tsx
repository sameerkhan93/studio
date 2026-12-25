"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { ThemeToggle } from "@/components/ThemeToggle";
import { GROUP_STYLE } from "@/lib/groups";
import { GROUPS, TOOLS } from "@/lib/tools";

const COLLAPSE_KEY = "morphe-studio-sidebar";

export function Sidebar({ mode }: { mode: "mock" | "fal" }) {
  const path = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState<Record<string, boolean>>({ Render: true, "Real estate": true, Refine: true, Create: true });
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => setMobileOpen(false), [path]);

  function toggleCollapsed() {
    setCollapsed((c) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });
  }

  const item = (href: string, label: string, icon: string, active: boolean) => (
    <Link
      key={href}
      href={href}
      title={collapsed ? label : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition ${
        active ? "bg-ink text-bg shadow-soft" : "text-ink-2 hover:bg-surface-2 hover:text-ink"
      } ${collapsed ? "justify-center" : ""}`}
    >
      <Icon name={icon} className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        className="fixed left-3 top-3 z-40 rounded-lg border border-line-strong bg-surface px-3 py-1.5 text-sm md:hidden"
      >
        Menu
      </button>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/60 md:hidden" onClick={() => setMobileOpen(false)} />}
      <nav
        aria-label="Tools"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-line bg-surface transition-all md:static md:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        } ${collapsed ? "w-16" : "w-64"}`}
      >
        <div className={`flex items-center border-b border-line px-3 py-3.5 ${collapsed ? "justify-center" : "justify-between"}`}>
          {!collapsed && (
            <Link href="/" className="flex items-center gap-2 font-display text-lg">
              <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-grad text-white" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round"><path d="M4 20V9l8-5 8 5v11" /><path d="M9 20v-6h6v6" /></svg>
              </span>
              Morphe <span className="-ml-1 italic text-muted">Studio</span>
            </Link>
          )}
          <button type="button" onClick={toggleCollapsed} aria-label={collapsed ? "Expand menu" : "Collapse menu"} className="rounded-md p-1 text-muted hover:bg-surface-2 hover:text-ink">
            <Icon name="collapse" />
          </button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto px-2 py-3">
          <div className="space-y-0.5">
            {item("/studio", "Home", "home", path === "/studio")}
            {item("/results", "My results", "gallery", path === "/results")}
          </div>
          {GROUPS.map((g) => (
            <div key={g}>
              {!collapsed ? (
                <button
                  type="button"
                  onClick={() => setOpen((o) => ({ ...o, [g]: !o[g] }))}
                  className="mb-1 flex w-full items-center justify-between px-2.5 text-[11px] font-semibold uppercase tracking-wider text-subtle hover:text-ink-2"
                >
                  <span className="flex items-center gap-2">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: `var(${GROUP_STYLE[g].color})` }} />
                    {g}
                  </span>
                  <Icon name="chevron" className={`h-3 w-3 transition ${open[g] ? "rotate-90" : ""}`} />
                </button>
              ) : (
                <div className="mx-3 mb-1 border-t border-line" />
              )}
              {(collapsed || open[g]) && (
                <div className="space-y-0.5">
                  {TOOLS.filter((t) => t.group === g).map((t) => item(`/tools/${t.id}`, t.name, t.id, path === `/tools/${t.id}`))}
                </div>
              )}
            </div>
          ))}
        </div>

        {!collapsed && (
          <div className="border-t border-line px-4 py-3 text-xs text-subtle">
            {mode === "mock" ? (
              <span>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-amber" />
                Demo mode, nothing is spent
              </span>
            ) : (
              <span>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-full bg-sage" />
                Live models connected
              </span>
            )}
            <div className="mt-3 flex items-center justify-between">
              <span>by MorpheLabs</span>
              <ThemeToggle compact />
            </div>
          </div>
        )}
        {collapsed && (
          <div className="flex justify-center border-t border-line py-3">
            <ThemeToggle compact className="scale-90" />
          </div>
        )}
      </nav>
    </>
  );
}
