import Link from "next/link";
import { notFound } from "next/navigation";
import { ModeBanner } from "@/components/ModeBanner";
import { ToolStudio } from "@/components/ToolStudio";
import { providerMode } from "@/lib/server/providers";
import { getTool } from "@/lib/tools";

export const dynamic = "force-dynamic";

export default async function ToolPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const tool = getTool(id);
  if (!tool) notFound();
  return (
    <div>
      <ModeBanner mode={providerMode()} />
      <nav className="mb-4 text-sm text-stone-500">
        <Link href="/" className="hover:text-stone-300">
          All tools
        </Link>{" "}
        / {tool.group}
      </nav>
      <h1 className="text-2xl font-semibold tracking-tight">{tool.name}</h1>
      <p className="mb-8 mt-1 text-stone-400">{tool.blurb}</p>
      <ToolStudio key={tool.id} toolId={tool.id} accessCodeRequired={Boolean(process.env.STUDIO_ACCESS_CODE?.trim())} />
    </div>
  );
}
