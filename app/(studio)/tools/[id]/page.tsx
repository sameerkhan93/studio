import { notFound } from "next/navigation";
import { Workspace } from "@/components/workspace/Workspace";
import { getTool } from "@/lib/tools";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = getTool(id);
  return { title: tool ? `${tool.name} · Morphe Studio` : "Morphe Studio" };
}

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) notFound();
  return <Workspace key={tool.id} toolId={tool.id} accessCodeRequired={Boolean(process.env.STUDIO_ACCESS_CODE?.trim())} />;
}
