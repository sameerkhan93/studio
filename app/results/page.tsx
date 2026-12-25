import { ResultsGallery } from "@/components/ResultsGallery";

export const metadata = { title: "My results · Morphe Studio" };

export default function ResultsPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-16 pt-14 md:px-8 md:pt-10">
      <h1 className="text-2xl font-semibold tracking-tight">My results</h1>
      <p className="mt-1 text-sm text-stone-400">Everything you made in this browser, newest first.</p>
      <ResultsGallery />
    </div>
  );
}
