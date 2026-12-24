export function ModeBanner({ mode }: { mode: "mock" | "fal" }) {
  if (mode !== "mock") return null;
  return (
    <div className="mb-6 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
      Demo mode: no model key is set, so results are placeholders and nothing is spent. Add <code>FAL_KEY</code> to
      the server environment for real renders.
    </div>
  );
}
