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
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs text-amber-200">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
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
              className={`group relative overflow-hidden rounded-2xl border border-stone-800 p-6 transition hover:border-amber-400/60 ${
                i === 0 ? "bg-gradient-to-br from-amber-500/20 via-stone-900 to-stone-950 lg:row-span-2" : "bg-stone-900/70"
              }`}
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/15 text-amber-300">
                <Icon name={id} className="h-6 w-6" />
              </div>
              <h2 className={`mt-4 font-semibold text-stone-100 ${i === 0 ? "text-2xl" : "text-lg"}`}>{t.name}</h2>
              <p className="mt-1 text-sm text-stone-400">{t.blurb}</p>
              {i === 0 && t.highlights && (
                <ol className="mt-6 grid gap-3 text-sm text-stone-300 sm:grid-cols-3 lg:grid-cols-1">
                  {["Upload your image", "Pick a look", "Compare and download"].map((s, n) => (
                    <li key={s} className="flex items-center gap-3">
                      <span className="font-mono text-xs text-amber-300">0{n + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              )}
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-amber-300 group-hover:gap-2">
                Open <Icon name="chevron" className="h-3.5 w-3.5" />
              </span>
            </Link>
          );
        })}
      </section>

      <div className="mt-12 flex items-baseline gap-3">
        <h2 className="text-xl font-semibold">All tools</h2>
        <span className="text-sm text-stone-500">{TOOLS.length} tools</span>
      </div>
      <div className="mt-4 space-y-8">
        {GROUPS.map((g) => (
          <section key={g}>
            <div className="mb-3 flex items-baseline gap-3">
              <h3 className="font-medium text-stone-200">{g}</h3>
              <span className="text-xs text-stone-500">{GROUP_BLURB[g]}</span>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {TOOLS.filter((t) => t.group === g).map((t) => (
                <Link
                  key={t.id}
                  href={`/tools/${t.id}`}
                  className="group flex gap-3 rounded-xl border border-stone-800 bg-stone-900/50 p-4 transition hover:border-amber-400/50 hover:bg-stone-900"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-800 text-stone-300 group-hover:text-amber-300">
                    <Icon name={t.id} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block text-sm font-medium text-stone-100">{t.name}</span>
                    <span className="mt-0.5 block text-xs text-stone-400">{t.blurb}</span>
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
