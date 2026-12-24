import { NextResponse } from "next/server";
import { DEFAULT_MODELS, endpointFor, providerMode } from "@/lib/server/providers";
import type { ModelKey } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function GET() {
  const models = Object.fromEntries(
    (Object.keys(DEFAULT_MODELS) as ModelKey[]).map((k) => [k, endpointFor(k)]),
  );
  return NextResponse.json({
    ok: true,
    mode: providerMode(),
    accessCodeRequired: Boolean(process.env.STUDIO_ACCESS_CODE?.trim()),
    models,
  });
}
