"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/Icons";
import { clearHistory, readHistory, type HistoryItem } from "@/lib/history";

export function ResultsGallery() {
  const [items, setItems] = useState<HistoryItem[] | null>(null);
  useEffect(() => setItems(readHistory()), []);

  if (items === null) return null;
  if (!items.length) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-stone-800 p-10 text-center text-sm text-stone-400">
        Nothing here yet.{" "}
        <Link href="/tools/exterior-render" className="text-amber-300 hover:underline">
          Make your first render
        </Link>
      </div>
    );
  }
  return (
    <>
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={() => {
            clearHistory();
            setItems([]);
          }}
          className="flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-200"
        >
          <Icon name="trash" /> Clear all
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {items.map((h) => (
          <figure key={h.id} className="overflow-hidden rounded-xl border border-stone-800 bg-stone-900/60">
            {h.kind === "video" ? (
              <video src={h.url} muted controls className="aspect-[4/3] w-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={h.url} alt={h.toolName} className="aspect-[4/3] w-full object-cover" />
            )}
            <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
              <Link href={`/tools/${h.toolId}`} className="truncate text-stone-300 hover:text-amber-300">
                {h.toolName}
              </Link>
              <a href={h.url} download target="_blank" rel="noreferrer" className="text-stone-400 hover:text-stone-200" aria-label="Download">
                <Icon name="download" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </>
  );
}
