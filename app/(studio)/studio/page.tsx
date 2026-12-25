import Link from "next/link";
import { Icon } from "@/components/Icons";
import { Greeting } from "@/components/Greeting";
import { providerMode } from "@/lib/server/providers";
import { getTool, GROUPS, TOOLS } from "@/lib/tools";

export const dynamic = "force-dynamic";

const GROUP_BLURB: Record<string, string> = {
  Render: "From photo, sketch, plan or model to a finished image",
  "Real estate": "Listing-ready photos without a shoot or a stager",
  Refine: "Fix one part, or sharpen for print",
  Create: "Concepts from words, videos from stills",
};

const FEATURED = ["exterior-render", "virtual-staging", "floor-plan-render"];

export default function Home() {
  const mode = providerMode();
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 md:px-8 md:pt-10">
      <Greeting />
      {mode === "mock" && (
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-xs text-accent-ink">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Demo mode: results are placeholders and nothing is spent until a model key is added
        </div>
      )}

      <section className="mt-8 grid gap-4 lg:grid-cols-3">
        {FEATURED.map((id, i) => {
          const t = getTool(id)!;
          return (
            <Link
              key={id}
              href={`/tools/${id}`}
              className={`group relative overflow-hidden rounded-2xl border border-line p-6 transition hover:border-accent/60 ${
                i === 0 ? "bg-gradient-to-br from-accent/20 via-surface to-bg lg:row-span-2" : "bg-surface"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/15 text-accent-ink">
                <Icon name={id} className="h-6 w-6" />
              </div>
              <h2 className={`mt-4 font-semibold text-ink ${i === 0 ? "text-2xl" : "text-lg"}`}>{t.name}</h2>
              <p className="mt-1 text-sm text-muted">{t.blurb}</p>
              {i === 0 && t.highlights && (
                <ol className="mt-6 grid gap-3 text-sm text-ink-2 sm:grid-cols-3 lg:grid-cols-1">
                  {["Upload your image", "Pick a look", "Compare and download"].map((s, n) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className="font-mono text-xs text-accent-ink">0{n + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              )}
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-accent-ink group-hover:gap-2">
                Open <Icon name="chevron" className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </section>

      <div className="mt-12 flex items-baseline gap-3">
        <h2 className="text-xl font-semibold">All tools</h2>
        <span className="text-sm text-subtle">{TOOLS.length} tools</span>
      </div>
      <div className="mt-4 space-y-8">
        {GROUPS.map((g) => (
          <section key={g}>
            <div className="mb-3 flex items-baseline gap-3">
              <h3 className="font-medium text-ink">{g}</h3>
              <span className="text-xs text-subtle">{GROUP_BLURB[g]}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.filter((t) => t.group === g).map((t) => (
                <Link
                  key={t.id}
                  href={`/tools/${t.id}`}
                  className="group flex gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-accent/50 hover:bg-surface"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-2 text-ink-2 group-hover:text-accent-ink">
                    <Icon name={t.id} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-ink">{t.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{t.blurb}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
