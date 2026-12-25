import type { Metadata } from "next";
import { Sidebar } from "@/components/Sidebar";
import { providerMode } from "@/lib/server/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "Morphe Studio: AI renders for architects and real estate",
  description: "Turn photos, sketches, plans and model screenshots into finished renders, staging and videos.",
};

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="h-screen overflow-hidden antialiased">
        <div className="flex h-full">
          <Sidebar mode={providerMode()} />
          <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </body>
    </html>
  );
}
