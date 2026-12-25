import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-2xl font-semibold">That tool doesn&apos;t exist</h1>
      <Link href="/studio" className="mt-4 inline-block text-accent hover:underline">
        See all tools
      </Link>
    </div>
  );
}
