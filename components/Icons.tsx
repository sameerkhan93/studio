// Simple stroke icons drawn for Morphe Studio.

type IconName =
  | "home"
  | "gallery"
  | "exterior-render"
  | "interior-render"
  | "floor-plan-render"
  | "sketch-to-render"
  | "model-to-render"
  | "renovate"
  | "virtual-staging"
  | "declutter"
  | "day-to-dusk"
  | "image-edit"
  | "upscale"
  | "image-to-video"
  | "text-to-image"
  | "chevron"
  | "collapse"
  | "upload"
  | "zoom-in"
  | "zoom-out"
  | "fit"
  | "compare"
  | "brush"
  | "eraser"
  | "download"
  | "sparkle"
  | "trash"
  | "reuse"
  | "check";

const PATHS: Record<IconName, string> = {
  home: "M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z",
  gallery: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  "exterior-render": "M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M9 11h.01M15 11h.01",
  "interior-render": "M4 20V9a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v11M2 20h20M7 16v-3h10v3M7 16h10",
  "floor-plan-render": "M3 3h18v18H3zM3 12h8M11 3v6M11 15v6M15 12h6",
  "sketch-to-render": "M4 20l4-1 11-11-3-3L5 16zM14 6l3 3M4 20h16",
  "model-to-render": "M12 2l9 5v10l-9 5-9-5V7zM12 22V12M21 7l-9 5-9-5",
  renovate: "M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5",
  "virtual-staging": "M4 18v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5M4 18h16M6 18v2M18 18v2M7 11V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v3",
  declutter: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  "day-to-dusk": "M17 18a5 5 0 0 0-10 0M12 2v3M4.2 10.2l1.4 1.4M1 18h2M21 18h2M18.4 11.6l1.4-1.4M23 22H1",
  "image-edit": "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z",
  upscale: "M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7",
  "image-to-video": "M3 5h13v14H3zM16 10l5-3v10l-5-3",
  "text-to-image": "M4 7V4h16v3M9 20h6M12 4v16",
  chevron: "M9 6l6 6-6 6",
  collapse: "M4 4h16v16H4zM9 4v16",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  "zoom-in": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3M11 8v6M8 11h6",
  "zoom-out": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.3-4.3M8 11h6",
  fit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  compare: "M12 3v18M5 7l-3 5 3 5M19 7l3 5-3 5",
  brush: "M9.1 11.9l8.5-8.5a2 2 0 0 1 2.9 2.9l-8.5 8.5M7 14a3 3 0 0 0-3 3c0 1.5-1 2.5-2 3 4 0 8-1 8-4a3 3 0 0 0-3-2z",
  eraser: "M7 21h10M3.6 14.6l7-7a2 2 0 0 1 2.8 0l4.9 4.9a2 2 0 0 1 0 2.8L13.5 20H8.4l-4.8-4.8a.4.4 0 0 1 0-.6z",
  download: "M12 4v12M7 11l5 5 5-5M4 20h16",
  sparkle: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 17l.7 1.8 1.8.7-1.8.7L19 22l-.7-1.8-1.8-.7 1.8-.7z",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  reuse: "M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5",
  check: "M5 12l5 5L20 7",
};

export function Icon({ name, className = "h-4 w-4" }: { name: string; className?: string }) {
  const d = PATHS[name as IconName] ?? PATHS.sparkle;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
