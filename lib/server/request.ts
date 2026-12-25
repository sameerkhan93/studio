import { z } from "zod";
import { TOOLS } from "@/lib/tools";

const dataUrl = z
  .string()
  .regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/, "Images must be PNG, JPEG or WebP data URLs.")
  .max(8_000_000, "Image is too large. Use one under about 6 MB.");

export const generateSchema = z.object({
  toolId: z.enum(TOOLS.map((t) => t.id) as [string, ...string[]]),
  image: dataUrl.optional(),
  markedImage: dataUrl.optional(),
  reference: dataUrl.optional(),
  style: z.string().max(60).optional(),
  options: z.record(z.string().max(40), z.string().max(60)).default({}),
  notes: z.string().max(2000).optional(),
  includes: z.array(z.string().max(40)).max(12).default([]),
  variations: z.number().int().min(1).max(4).default(1),
  quality: z.enum(["draft", "final"]).default("draft"),
  resolution: z.enum(["1K", "2K", "4K"]).default("1K"),
});

export type GenerateBody = z.infer<typeof generateSchema>;

/** Checks the optional access code. Returns an error message, or null when allowed. */
export function checkAccess(req: Request): string | null {
  const code = process.env.STUDIO_ACCESS_CODE?.trim();
  if (!code) return null;
  return req.headers.get("x-access-code") === code ? null : "Enter the studio access code to generate.";
}
