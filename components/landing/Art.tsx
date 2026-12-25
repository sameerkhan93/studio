// Original line-art illustrations used on the landing page. Each scene has a
// sketch state and a finished state, so motion can move between them.

type Mode = "sketch" | "render" | "dusk" | "animated";

const r = (x: number, y: number, w: number, h: number) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

function vis(mode: Mode, layer: "line" | "fill" | "dusk" | "grid"): number | undefined {
  if (mode === "animated") return undefined; // GSAP sets these
  if (layer === "grid") return mode === "sketch" ? 1 : 0;
  if (layer === "line") return mode === "sketch" ? 1 : 0.25;
  if (layer === "fill") return mode === "sketch" ? 0 : 1;
  return mode === "dusk" ? 1 : 0;
}

/** A two-storey house of cantilevered concrete boxes around a timber core. */
export function BuildingArt({ mode = "render", className = "" }: { mode?: Mode; className?: string }) {
  const slats = Array.from({ length: 10 }, (_, i) => 566 + i * 9.5);
  const lines = [
    r(230, 250, 330, 140), // left upper box
    r(660, 270, 330, 130), // right upper box
    r(560, 170, 100, 430), // core
    r(270, 390, 290, 210), // left base
    r(660, 400, 290, 200), // right base
    r(255, 275, 280, 90), // left glazing
    r(685, 295, 280, 80), // right glazing
    r(290, 420, 250, 180), // left base glazing
    r(680, 425, 250, 175), // right base glazing
    "M40 600H1160",
    "M580 200V600M640 200V600",
    "M230 250L215 240H575L560 250",
    "M660 270L645 262H1005L990 270",
  ];
  return (
    <svg viewBox="0 0 1200 700" className={className} role="img" aria-label="Illustration of a modern two-storey house">
      <defs>
        <linearGradient id="sky-day" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bcd3e0" />
          <stop offset="1" stopColor="#efe8da" />
        </linearGradient>
        <linearGradient id="sky-dusk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2540" />
          <stop offset="0.6" stopColor="#7a4a5a" />
          <stop offset="1" stopColor="#e7945f" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fa6b3" />
          <stop offset="1" stopColor="#3b4a55" />
        </linearGradient>
        <linearGradient id="glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd59a" />
          <stop offset="1" stopColor="#f39a52" />
        </linearGradient>
        <pattern id="bp-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Sky */}
      <g className="art-fill" style={{ opacity: vis(mode, "fill") }}>
        <rect width="1200" height="700" fill="url(#sky-day)" />
      </g>
      <g className="art-dusk" style={{ opacity: vis(mode, "dusk") }}>
        <rect width="1200" height="700" fill="url(#sky-dusk)" />
      </g>
      <g className="art-grid" style={{ opacity: vis(mode, "grid") }}>
        <rect width="1200" height="700" fill="url(#bp-grid)" />
      </g>

      {/* Materials */}
      <g className="art-fill" style={{ opacity: vis(mode, "fill") }}>
        <circle cx="130" cy="430" r="120" fill="#5f7a5e" />
        <circle cx="200" cy="500" r="90" fill="#4c664c" />
        <circle cx="1080" cy="440" r="125" fill="#58745a" />
        <circle cx="1010" cy="520" r="80" fill="#486249" />
        <rect x="0" y="600" width="1200" height="100" fill="#8e8b7f" />
        <rect x="560" y="170" width="100" height="430" fill="#7a5236" />
        {slats.map((x) => (
          <rect key={x} x={x} y="170" width="3" height="430" fill="#5e3e28" />
        ))}
        <rect x="230" y="250" width="330" height="140" fill="#d9d4ca" />
        <rect x="660" y="270" width="330" height="130" fill="#d4cfc4" />
        <rect x="255" y="275" width="280" height="90" fill="url(#glass)" />
        <rect x="685" y="295" width="280" height="80" fill="url(#glass)" />
        <rect x="270" y="390" width="290" height="210" fill="#cbc5b9" />
        <rect x="660" y="400" width="290" height="200" fill="#c7c1b5" />
        <rect x="290" y="420" width="250" height="180" fill="url(#glass)" />
        <rect x="680" y="425" width="250" height="175" fill="url(#glass)" />
        <path d="M230 380 Q280 360 330 382 T430 380 T560 382 V395 H230Z" fill="#6c8a5e" />
        <path d="M660 392 Q710 374 760 393 T860 390 T990 393 V405 H660Z" fill="#6c8a5e" />
        <rect x="215" y="240" width="360" height="10" fill="#bdb6aa" />
        <rect x="645" y="262" width="360" height="8" fill="#bdb6aa" />
      </g>

      {/* Dusk: lit windows */}
      <g className="art-dusk" style={{ opacity: vis(mode, "dusk") }}>
        <rect x="0" y="600" width="1200" height="100" fill="#3a3533" opacity="0.65" />
        <rect x="255" y="275" width="280" height="90" fill="url(#glow)" opacity="0.85" />
        <rect x="685" y="295" width="280" height="80" fill="url(#glow)" opacity="0.8" />
        <rect x="290" y="420" width="250" height="180" fill="url(#glow)" opacity="0.75" />
        <rect x="680" y="425" width="250" height="175" fill="url(#glow)" opacity="0.7" />
        <rect x="0" y="0" width="1200" height="700" fill="#10142a" opacity="0.18" />
      </g>

      {/* Drawing lines */}
      <g
        className="art-lines"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ opacity: vis(mode, "line") }}
      >
        {lines.map((d, i) => (
          <path key={i} d={d} pathLength={1} className="art-draw" />
        ))}
        {slats.map((x) => (
          <path key={x} d={`M${x} 172V598`} pathLength={1} className="art-draw" strokeWidth="1" />
        ))}
        <circle cx="130" cy="430" r="120" pathLength={1} className="art-draw" strokeWidth="1.2" />
        <circle cx="1080" cy="440" r="125" pathLength={1} className="art-draw" strokeWidth="1.2" />
      </g>
    </svg>
  );
}

/** An empty room that gets furnished. */
export function RoomArt({ mode = "render", className = "" }: { mode?: Exclude<Mode, "dusk" | "animated">; className?: string }) {
  const furnished = mode === "render";
  return (
    <svg viewBox="0 0 800 520" className={className} role="img" aria-label={furnished ? "Staged living room" : "Empty room"}>
      <rect width="800" height="520" fill={furnished ? "#e9e2d6" : "#ece8e1"} />
      <path d="M0 380 L800 380 L800 520 L0 520Z" fill={furnished ? "#b58a63" : "#c9b9a3"} />
      <rect x="470" y="70" width="230" height="230" fill="#c8d6dd" stroke="#8c8577" strokeWidth="6" />
      <path d="M585 70V300M470 185H700" stroke="#8c8577" strokeWidth="4" />
      <path d="M0 380H800" stroke="#9c9283" strokeWidth="2" />
      {furnished ? (
        <g>
          <ellipse cx="330" cy="455" rx="260" ry="38" fill="#d9cbb5" />
          <rect x="140" y="300" width="380" height="90" rx="24" fill="#6f8a7a" />
          <rect x="140" y="260" width="380" height="60" rx="22" fill="#7e9a8a" />
          <rect x="120" y="300" width="40" height="95" rx="16" fill="#647e6f" />
          <rect x="500" y="300" width="40" height="95" rx="16" fill="#647e6f" />
          <rect x="260" y="410" width="160" height="22" rx="8" fill="#5b4330" />
          <rect x="600" y="240" width="8" height="140" fill="#3b3631" />
          <path d="M570 240h68l-14-50h-40z" fill="#efe2c8" />
          <rect x="190" y="110" width="200" height="120" fill="#c26a3d" />
          <rect x="205" y="125" width="170" height="90" fill="#e4b48d" />
          <path d="M720 380c-10-60 10-110 30-140 10 40 20 90 0 140z" fill="#4f6b52" />
          <rect x="705" y="350" width="40" height="40" rx="6" fill="#a1866a" />
        </g>
      ) : (
        <g fill="none" stroke="#9c9283" strokeWidth="2" strokeDasharray="8 8">
          <rect x="140" y="260" width="380" height="130" rx="22" />
          <ellipse cx="330" cy="455" rx="260" ry="38" />
        </g>
      )}
    </svg>
  );
}

/** A floor plan that gets coloured and furnished. */
export function PlanArt({ mode = "render", className = "" }: { mode?: Exclude<Mode, "dusk" | "animated">; className?: string }) {
  const done = mode === "render";
  return (
    <svg viewBox="0 0 800 520" className={className} role="img" aria-label={done ? "Coloured floor plan" : "Line floor plan"}>
      <rect width="800" height="520" fill={done ? "#f1ece3" : "#f7f5f0"} />
      {done && (
        <g>
          <rect x="80" y="60" width="330" height="230" fill="#d8c3a5" />
          <rect x="410" y="60" width="310" height="180" fill="#c9d2c5" />
          <rect x="410" y="240" width="310" height="220" fill="#d9cdbd" />
          <rect x="80" y="290" width="200" height="170" fill="#c4d0d6" />
          <rect x="280" y="290" width="130" height="170" fill="#e4dccd" />
          <rect x="120" y="110" width="170" height="70" rx="14" fill="#6f8a7a" />
          <rect x="180" y="200" width="90" height="50" rx="6" fill="#8a6b4f" />
          <rect x="460" y="90" width="150" height="110" rx="8" fill="#efe9de" stroke="#b9ad9b" />
          <circle cx="560" cy="340" r="50" fill="#a48667" />
          <rect x="110" y="320" width="70" height="110" rx="8" fill="#f4f1ea" stroke="#9fb0b8" />
        </g>
      )}
      <g fill="none" stroke="#2e2a25" strokeWidth={done ? 7 : 5} strokeLinejoin="round">
        <path d="M80 60H720V460H80Z" />
        <path d="M410 60V170M410 220V460M80 290H230M280 290H410M280 290V460M410 240H560M610 240H720" />
      </g>
      {!done && (
        <g fill="#6d655a" fontFamily="sans-serif" fontSize="16">
          <text x="200" y="180">Living</text>
          <text x="530" y="150">Bedroom</text>
          <text x="530" y="350">Kitchen</text>
          <text x="140" y="380">Bath</text>
        </g>
      )}
    </svg>
  );
}
