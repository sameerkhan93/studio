import { NextResponse } from "next/server";
import { getProvider } from "@/lib/server/providers";
import { checkAccess } from "@/lib/server/request";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const denied = checkAccess(req);
  if (denied) return NextResponse.json({ error: denied }, { status: 401 });
  const { id } = await params;
  const state = await getProvider().status(id);
  return NextResponse.json(state, { status: state.status === "FAILED" ? 502 : 200 });
}
