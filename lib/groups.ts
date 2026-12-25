import type { PhotoKey } from "@/lib/photos";
import type { ToolGroup } from "@/lib/tools";

/** Colour, cover photo and one-line description for each tool group. Colours are CSS variable names. */
export const GROUP_STYLE: Record<ToolGroup, { color: string; tint: string; photo: PhotoKey; blurb: string; tagline: string }> = {
  Render: {
    color: "--violet",
    tint: "--tint-violet",
    photo: "villaPool",
    blurb: "From photo, sketch, plan or model to a finished image",
    tagline: "Sketches, models and plans, rendered with real light and materials.",
  },
  "Real estate": {
    color: "--teal",
    tint: "--tint-teal",
    photo: "livingMinimal",
    blurb: "Listing-ready photos without a shoot or a stager",
    tagline: "Stage empty rooms, clear clutter and shoot twilight without waiting for it.",
  },
  Refine: {
    color: "--amber",
    tint: "--tint-amber",
    photo: "patio",
    blurb: "Fix one part, or sharpen for print",
    tagline: "Paint one area to change only that part, then upscale for the board.",
  },
  Create: {
    color: "--coral",
    tint: "--tint-coral",
    photo: "glowHouse",
    blurb: "Concepts from words, videos from stills",
    tagline: "Concepts from a written brief, and slow camera moves from a still.",
  },
};
