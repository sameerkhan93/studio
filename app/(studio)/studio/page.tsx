import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Greeting } from "@/components/Greeting";
import { Photo } from "@/components/Photo";
import { GROUP_STYLE } from "@/lib/groups";
import { TOOL_PHOTO } from "@/lib/photos";
import { providerMode } from "@/lib/server/providers";
import { getTool, GROUPS, TOOLS } from "@/lib/tools";

export const dynamic = "force-dynamic";

const FEATURED = ["sketch-to-render", "virtual-staging", "day-to-dusk"];

export default function Home() {
  const mode = providerMode();
  return (
    <div className="mx-auto max-w-[1240px] px-5 pb-20 pt-16 md:px-10 md:pt-10">
      {/* Welcome banner */}
      <section className="relative isolate overflow-hidden rounded-[32px] border border-line shadow-lift">
        <div className="absolute inset-0 -z-10">
          <Photo photo="villaPool" width={2400} priority sizes="(min-width: 1240px) 1240px, 100vw" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
          <div className="absolute inset-0 opacity-50 mix-blend-soft-light" style={{ background: "var(--grad)" }} />
        </div>
        <div className="grid gap-8 px-7 py-10 text-white md:grid-cols-[1.3fr_1fr] md:px-12 md:py-14">
          <div>
            <Greeting />
            {mode === "mock" && (
              <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1 text-xs backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ffc14d]" />
                Demo mode: results are sample photos and nothing is spent until a model key is added
              </div>
            )}
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/tools/sketch-to-render" className="btn-grad rounded-full px-6 py-3 text-sm font-semibold">
                Start from a sketch
              </Link>
              <Link href="/tools/exterior-render" className="rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-medium backdrop-blur-md transition hover:bg-white/20">
                Render a photo
              </Link>
            </div>
          </div>
          <div className="hidden items-end justify-end md:flex">
            <dl className="grid grid-cols-3 gap-3 text-right">
              {[
                ["13", "tools"],
                ["4", "variations a run"],
                ["4K", "max output"],
              ].map(([v, l]) => (
                <div key={l} className="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur-md">
                  <dd className="font-display text-3xl font-light">{v}</dd>
                  <dt className="text-[11px] text-white/70">{l}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Featured */}
      <div className="mt-14 flex items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-accent">Start here</p>
          <h2 className="mt-2 font-display text-3xl font-light text-ink md:text-4xl">Most used this week</h2>
        </div>
      </div>
      <section className="mt-6 grid gap-5 md:grid-cols-3">
        {FEATURED.map((id) => {
          const t = getTool(id)!;
          const g = GROUP_STYLE[t.group];
          return (
            <Link key={id} href={`/tools/${id}`} className="group relative overflow-hidden rounded-[26px] border border-line bg-surface shadow-soft transition duration-500 hover:-translate-y-1 hover:shadow-lift">
              <div className="relative aspect-[16/11] overflow-hidden">
                <Photo photo={TOOL_PHOTO[id]} width={1200} sizes="(min-width: 768px) 33vw, 100vw" sketch={id === "sketch-to-render"} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
                {id === "sketch-to-render" && (
                  <div className="absolute inset-0 transition-[clip-path] duration-[1.2s] ease-out [clip-path:inset(0_0_0_55%)] group-hover:[clip-path:inset(0_0_0_0%)]">
                    <Photo photo={TOOL_PHOTO[id]} width={1200} sizes="(min-width: 768px) 33vw, 100vw" className="h-full w-full object-cover" alt="" />
                  </div>
                )}
                <span className="absolute left-4 top-4 rounded-full px-2.5 py-1 text-[11px] font-semibold text-white" style={{ background: `var(${g.color})` }}>
                  {t.group}
                </span>
              </div>
              <div className="flex items-start gap-3 p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `var(${g.tint})`, color: `var(${g.color})` }}>
                  <Icon name={id} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">{t.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{t.blurb}</span>
                </span>
                <Icon name="chevron" className="ml-auto mt-1 h-4 w-4 shrink-0 text-subtle transition group-hover:translate-x-1 group-hover:text-ink" />
              </div>
            </Link>
          );
        })}
      </section>

      {/* All tools */}
      <div className="mt-16 flex items-baseline gap-3">
        <h2 className="font-display text-3xl font-light text-ink md:text-4xl">All tools</h2>
        <span className="text-sm text-subtle">{TOOLS.length} tools</span>
      </div>
      <div className="mt-6 space-y-12">
        {GROUPS.map((g) => {
          const st = GROUP_STYLE[g];
          return (
            <section key={g}>
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold" style={{ background: `var(${st.tint})`, color: `var(${st.color})` }}>
                  <span className="h-1.5 w-1.5 rounded-full" style={{ background: `var(${st.color})` }} />
                  {g}
                </span>
                <span className="text-sm text-muted">{st.blurb}</span>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {TOOLS.filter((t) => t.group === g).map((t) => (
                  <Link key={t.id} href={`/tools/${t.id}`} className="group overflow-hidden rounded-2xl border border-line bg-surface transition duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-soft">
                    <div className="relative aspect-[16/9] overflow-hidden bg-surface-2">
                      <Photo photo={TOOL_PHOTO[t.id]} width={800} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
                      <span className="absolute bottom-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 shadow-sm backdrop-blur" style={{ color: `var(${st.color})` }}>
                        <Icon name={t.id} className="h-4 w-4" />
                      </span>
                    </div>
                    <div className="p-4">
                      <span className="block text-sm font-semibold text-ink">{t.name}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted">{t.blurb}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      <p className="mt-14 text-xs text-subtle">
        Photos on this page are from Unsplash and illustrate each tool; they were not made with Morphe Studio. Credits are in CREDITS.md.
      </p>
    </div>
  );
}
