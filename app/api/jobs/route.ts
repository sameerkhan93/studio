import { NextResponse } from "next/server";
import { buildPrompt, getTool, modelFor } from "@/lib/tools";
import { getProvider } from "@/lib/server/providers";
import { checkAccess, generateSchema } from "@/lib/server/request";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const denied = checkAccess(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Send a JSON body." }, { status: 400 });
  }
  const parsed = generateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  const body = parsed.data;
  const tool = getTool(body.toolId)!;

  if (tool.input?.required && !body.image) {
    return NextResponse.json({ error: `Upload a ${tool.input.label.toLowerCase()} first.` }, { status: 400 });
  }
  if (tool.mask === "required" && !body.markedImage) {
    return NextResponse.json({ error: "Paint over the area you want to change." }, { status: 400 });
  }
  if (tool.notesRequired && !body.notes?.trim()) {
    return NextResponse.json({ error: "Describe what you want first." }, { status: 400 });
  }

  // Image order matters: the prompt refers to images by position.
  const images: string[] = [];
  if (tool.input && body.image) images.push(body.image);
  let markedIndex: number | undefined;
  let referenceIndex: number | undefined;
  if (tool.mask && body.markedImage && tool.model === "edit") {
    images.push(body.markedImage);
    markedIndex = images.length;
  }
  if (tool.reference && body.reference && tool.model === "edit") {
    images.push(body.reference);
    referenceIndex = images.length;
  }

  const prompt = buildPrompt(tool, body, { markedIndex, referenceIndex });
  const provider = getProvider();
  const state = await provider.submit({
    model: modelFor(tool, body.quality),
    prompt,
    images,
    resolution: body.resolution,
    options: body.options,
    count: body.variations,
    toolId: tool.id,
  });

  if (state.status === "FAILED") {
    return NextResponse.json({ error: state.error ?? "Generation failed." }, { status: 502 });
  }
  return NextResponse.json({ ...state, provider: provider.name });
}
