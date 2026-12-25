"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/Icons";
import { optionValue, supportsVariations, type Quality, type Resolution, type ToolDef } from "@/lib/tools";

export interface Settings {
  style: string;
  options: Record<string, string>;
  includes: string[];
  notes: string;
  variations: number;
  quality: Quality;
  resolution: Resolution;
}

interface Props {
  tool: ToolDef;
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  source: string | null;
  onPickSource: (file: File) => void;
  onClearSource: () => void;
  reference: string | null;
  onPickReference: (file: File) => void;
  onClearReference: () => void;
  accessCodeRequired: boolean;
  accessCode: string;
  onAccessCode: (v: string) => void;
  cost: number;
  busy: boolean;
  phase: string;
  canGenerate: boolean;
  blocker: string | null;
  onGenerate: () => void;
}

function Section({ title, icon, children, defaultOpen = true }: { title: string; icon: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="rounded-xl border border-stone-800 bg-stone-900/60">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm font-medium text-stone-200"
      >
        <Icon name={icon} className="h-4 w-4 text-stone-400" />
        <span className="flex-1">{title}</span>
        <Icon name="chevron" className={`h-3.5 w-3.5 text-stone-500 transition ${open ? "rotate-90" : ""}`} />
      </button>
      {open && <div className="space-y-3 px-3.5 pb-3.5">{children}</div>}
    </section>
  );
}

function Segmented({ value, choices, onPick, label }: { value: string; choices: string[]; onPick: (c: string) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5">
      {choices.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          onClick={() => onPick(c)}
          className={`rounded-lg border px-2.5 py-1 text-xs transition ${
            value === c ? "border-amber-400 bg-amber-400/15 text-amber-100" : "border-stone-700 text-stone-300 hover:border-stone-500"
          }`}
        >
          {c}
        </button>
      ))}
    </div>
  );
}

function FilePick({ onPick, children, className }: { onPick: (f: File) => void; children: React.ReactNode; className?: string }) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} className={className}>
        {children}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
          e.target.value = "";
        }}
      />
    </>
  );
}

export function SettingsPanel(p: Props) {
  const { tool, settings: s, onChange } = p;
  const variations = supportsVariations(tool);

  return (
    <aside aria-label="Settings" className="flex h-full flex-col">
      <div className="border-b border-stone-800 px-4 py-3">
        <h2 className="text-sm font-semibold text-stone-100">Settings</h2>
        <p className="text-xs text-stone-500">{tool.name}</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3">
        {p.accessCodeRequired && (
          <label className="block rounded-xl border border-stone-800 bg-stone-900/60 p-3.5 text-sm">
            <span className="mb-1 block font-medium text-stone-200">Access code</span>
            <input
              type="password"
              value={p.accessCode}
              onChange={(e) => p.onAccessCode(e.target.value)}
              className="w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-1.5"
            />
          </label>
        )}

        {tool.input && (
          <Section title={tool.input.label} icon="upload">
            {p.source ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.source} alt="Source" className="h-16 w-20 rounded-lg border border-stone-700 object-cover" />
                <div className="flex flex-col gap-1 text-xs">
                  <FilePick onPick={p.onPickSource} className="text-left text-amber-300 hover:text-amber-200">
                    Replace image
                  </FilePick>
                  <button type="button" onClick={p.onClearSource} className="text-left text-stone-400 hover:text-stone-200">
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <FilePick
                onPick={p.onPickSource}
                className="flex w-full flex-col items-center gap-1 rounded-lg border border-dashed border-stone-700 px-3 py-5 text-center text-xs text-stone-400 hover:border-amber-400/60 hover:text-stone-200"
              >
                <Icon name="upload" className="h-5 w-5" />
                Drop on the canvas or click to upload
                <span className="text-stone-500">{tool.input.hint}</span>
              </FilePick>
            )}
          </Section>
        )}

        <Section title={tool.notesRequired ? "Description" : "Changes"} icon="image-edit">
          <textarea
            value={s.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
            rows={3}
            maxLength={2000}
            placeholder={tool.notesPlaceholder}
            aria-label={tool.notesRequired ? "Description" : "Changes"}
            className="w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-sm placeholder:text-stone-500"
          />
          {tool.mask && (
            <p className="text-xs text-stone-500">
              {tool.mask === "required" ? "Paint the area to change on the canvas with the brush." : "Optional: paint an area on the canvas to change only that part."}
            </p>
          )}
        </Section>

        {(tool.styles || tool.options) && (
          <Section title="Look" icon="sparkle">
            {tool.styles && (
              <div>
                <div className="mb-1.5 text-xs text-stone-400">Style</div>
                <Segmented label="Style" value={s.style} choices={tool.styles} onPick={(c) => onChange({ style: c })} />
              </div>
            )}
            {tool.options?.map((o) => (
              <div key={o.id}>
                <div className="mb-1.5 text-xs text-stone-400">{o.label}</div>
                <Segmented
                  label={o.label}
                  value={optionValue(tool, { options: s.options }, o.id)}
                  choices={o.choices}
                  onPick={(c) => onChange({ options: { ...s.options, [o.id]: c } })}
                />
              </div>
            ))}
          </Section>
        )}

        {tool.reference && (
          <Section title="Match a look" icon="gallery" defaultOpen={false}>
            <p className="text-xs text-stone-500">Borrow materials, palette and mood from another image. Your upload keeps its layout and camera.</p>
            {p.reference ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.reference} alt="Reference" className="h-14 w-20 rounded-lg border border-stone-700 object-cover" />
                <button type="button" onClick={p.onClearReference} className="text-xs text-stone-400 hover:text-stone-200">
                  Remove
                </button>
              </div>
            ) : (
              <FilePick onPick={p.onPickReference} className="rounded-lg border border-dashed border-stone-700 px-3 py-2 text-xs text-stone-400 hover:border-stone-500">
                + Add a reference image
              </FilePick>
            )}
          </Section>
        )}

        {tool.includes && tool.includes.length > 0 && (
          <Section title="Include" icon="check">
            <div className="space-y-2">
              {tool.includes.map((inc) => {
                const on = s.includes.includes(inc.id);
                return (
                  <label key={inc.id} className="flex cursor-pointer items-start justify-between gap-3">
                    <span>
                      <span className="block text-sm text-stone-200">{inc.label}</span>
                      <span className="block text-xs text-stone-500">{inc.hint}</span>
                    </span>
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={on}
                      onChange={() => onChange({ includes: on ? s.includes.filter((i) => i !== inc.id) : [...s.includes, inc.id] })}
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full p-0.5 transition peer-focus-visible:ring-2 peer-focus-visible:ring-amber-400 ${
                        on ? "bg-amber-400" : "bg-stone-700"
                      }`}
                    >
                      <span className={`h-4 w-4 rounded-full bg-white transition ${on ? "translate-x-4" : ""}`} />
                    </span>
                  </label>
                );
              })}
            </div>
          </Section>
        )}

        {(variations || tool.model === "edit") && (
          <Section title="Output" icon="fit">
            {variations && (
              <div>
                <div className="mb-1.5 text-xs text-stone-400">Variations per run</div>
                <Segmented label="Variations per run" value={String(s.variations)} choices={["1", "2", "3", "4"]} onPick={(c) => onChange({ variations: Number(c) })} />
              </div>
            )}
            {tool.model === "edit" && (
              <div>
                <div className="mb-1.5 text-xs text-stone-400">Quality</div>
                <Segmented
                  label="Quality"
                  value={s.quality === "final" ? "Final detail" : "Fast draft"}
                  choices={["Fast draft", "Final detail"]}
                  onPick={(c) => onChange({ quality: c === "Final detail" ? "final" : "draft" })}
                />
              </div>
            )}
            {variations && (
              <div>
                <div className="mb-1.5 text-xs text-stone-400">Size</div>
                <Segmented label="Size" value={s.resolution} choices={["1K", "2K", "4K"]} onPick={(c) => onChange({ resolution: c as Resolution })} />
              </div>
            )}
          </Section>
        )}
      </div>

      <div className="border-t border-stone-800 p-3">
        <button
          type="button"
          onClick={p.onGenerate}
          disabled={p.busy || !p.canGenerate}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-semibold text-stone-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Icon name="sparkle" />
          {p.busy ? `${p.phase}…` : tool.output === "video" ? "Make video" : "Generate"}
          <span className="rounded-md bg-stone-950/15 px-1.5 py-0.5 text-xs font-medium">about ${p.cost.toFixed(2)}</span>
        </button>
        <p className="mt-1.5 text-center text-xs text-stone-500">{p.blocker ?? "Model list price per run"}</p>
      </div>
    </aside>
  );
}
