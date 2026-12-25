import type { Metadata } from "next";
import { themeBootScript } from "@/components/ThemeToggle";
import "./globals.css";

export const metadata: Metadata = {
  title: "Morphe Studio: from sketch to client-ready render",
  description:
    "AI rendering studio for architects. Turn sketches, models, plans and site photos into presentation renders, staging and video in about a minute.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="antialiased">{children}</body>
    </html>
  );
}
