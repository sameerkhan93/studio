"use client";

import { useRef, useState } from "react";
import { fileToDataUrl, normaliseImage } from "@/lib/image-client";

interface Props {
  label: string;
  hint: string;
  value: string | null;
  onChange: (dataUrl: string | null) => void;
  compact?: boolean;
}

export function ImageDrop({ label, hint, value, onChange, compact }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function take(file: File | undefined) {
    setError(null);
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
      setError("Use a PNG, JPG or WebP image.");
      return;
    }
    try {
      onChange(await normaliseImage(await fileToDataUrl(file)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-sm">
        <span className="font-medium text-stone-200">{label}</span>
        {value && (
          <button type="button" className="text-xs text-stone-400 hover:text-stone-200" onClick={() => onChange(null)}>
            Remove
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files[0]);
        }}
        className={`flex w-full items-center justify-center overflow-hidden rounded-xl border border-dashed transition ${
          over ? "border-amber-400 bg-amber-400/10" : "border-stone-600 bg-stone-900 hover:border-stone-400"
        } ${compact ? "h-28" : "h-48"}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={label} className="h-full w-full object-contain" />
        ) : (
          <span className="px-4 text-center text-sm text-stone-400">
            Drop an image or click to upload
            <br />
            <span className="text-xs text-stone-500">{hint}</span>
          </span>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          take(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
    </div>
  );
}
