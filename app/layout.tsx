import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/inter-tight/index.css";
import { PencilFilter } from "@/components/PencilFilter";
import { themeBootScript } from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Morphe Studio: from sketch to client-ready render",
  description:
    "AI rendering studio for architects. Turn sketches, models, plans and site photos into presentation renders, staging and video in about a minute.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f5f0" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c14" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
        <link rel="preconnect" href="https://images.unsplash.com" />
      </head>
      <body className="antialiased">
        <PencilFilter />
        {children}
      </body>
    </html>
  );
}
