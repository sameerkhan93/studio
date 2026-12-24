import Link from "next/link";
import { ModeBanner } from "@/components/ModeBanner";
import { providerMode } from "@/lib/server/providers";
import { GROUPS, TOOLS } from "@/lib/tools";

export const dynamic = "force-dynamic";

const GROUP_BLURB: Record<string, string> = {
  Render: "From photo, sketch, plan or model to a finished image.",
  "Real estate": "Listing-ready photos without a shoot or a stager.",
  Refine: "Fix part of an image or sharpen it for print.",
  Create: "Concepts from words, and videos from stills.",
};

export default function Home() {
  return (
    <div>
      <ModeBanner mode={providerMode()} />
      <section className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">AI renders for architects, designers and real estate</h1>
        <p className="mt-3 text-stone-400">
          Upload what you have, pick a style, and get a photoreal render, a staged room or a short video in about a minute.
        </p>
      </section>
      <div className="space-y-10">
        {GROUPS.map((g) => (
          <section key={g}>
            <h2 className="text-lg font-semibold">{g}</h2>
            <p className="mb-4 text-sm text-stone-500">{GROUP_BLURB[g]}</p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.filter((t) => t.group === g).map((t) => (
                <Link
                  key={t.id}
                  href={`/tools/${t.id}`}
                  className="group rounded-2xl border border-stone-800 bg-stone-900/60 p-5 transition hover:border-amber-400/60 hover:bg-stone-900"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">{t.name}</h3>
                    <span className="text-xs text-stone-500 group-hover:text-amber-300">{t.output === "video" ? "Video" : "Image"}</span>
                  </div>
                  <p className="mt-2 text-sm text-stone-400">{t.blurb}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
