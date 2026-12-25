"use client";

import Link from "next/link";
import { useRef } from "react";
import { Photo } from "@/components/Photo";
import { prefersReducedMotion, registerGsap, scrollToId, useIsoLayoutEffect } from "@/components/landing/motion";
import { Roll } from "@/components/landing/Text";

const STAGES = [
  { n: "01", label: "Your sketch", line: "A hand sketch, an elevation or a viewport screenshot." },
  { n: "02", label: "Geometry locked", line: "Proportions and camera stay exactly as you drew them." },
  { n: "03", label: "Light and materials", line: "Concrete, timber, glass and planting at real scale." },
  { n: "04", label: "Client-ready", line: "A presentation image in about a minute." },
];

const FLOATERS = [
  { photo: "livingNeutral" as const, cls: "left-[6%] top-[58%] w-[15vw] aspect-[4/5] hidden lg:block", dx: -260, dy: 140, r: -6 },
  { photo: "duskHouse" as const, cls: "right-[4%] top-[12%] w-[13vw] aspect-[4/3] hidden lg:block", dx: 240, dy: -180, r: 5 },
  { photo: "kitchen" as const, cls: "right-[30%] bottom-[5%] w-[11vw] aspect-square hidden lg:block", dx: 120, dy: 260, r: -3 },
];

// Where the framed image sits before it opens up to the full screen.
const FRAME_DESKTOP = "inset(22% 6% 20% 56% round 28px)";
const FRAME_MOBILE = "inset(63% 5% 5% 5% round 22px)";
const FRAME_FULL = "inset(0% 0% 0% 0% round 0px)";

/**
 * Pinned hero, about five screens of scroll. A small framed pencil sketch
 * sits beside the headline; as you scroll, the headline parts, the frame
 * grows to fill the whole page, a render line sweeps the sketch into a
 * finished photo, and studio details settle over it.
 */
export function Hero({ ready }: { ready: boolean }) {
  const root = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const { gsap } = registerGsap();
    const reduced = prefersReducedMotion();
    const mm = gsap.matchMedia();

    mm.add({ desktop: "(min-width: 768px)", mobile: "(max-width: 767px)" }, (c) => {
      const start = c.conditions?.desktop ? FRAME_DESKTOP : FRAME_MOBILE;
      if (reduced) {
        gsap.set("[data-frame]", { clipPath: start });
        gsap.set("[data-sketch], [data-scan], [data-chip], [data-final], [data-scrim]", { opacity: 0 });
        gsap.set("[data-stage]", { opacity: 0 });
        gsap.set("[data-stage='3']", { opacity: 1 });
        return;
      }
      gsap.set("[data-frame]", { clipPath: start });
      gsap.set("[data-frame-img]", { scale: 1.35 });
      gsap.set("[data-sketch]", { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 });
      gsap.set("[data-scan]", { left: "0%", opacity: 0 });
      gsap.set("[data-chip]", { opacity: 0, y: 24 });
      gsap.set("[data-final] .reveal-item", { yPercent: 110 });
      gsap.set("[data-scrim]", { opacity: 0 });
      gsap.set("[data-stage]", { opacity: 0, y: 18 });
      gsap.set("[data-stage='0']", { opacity: 1, y: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "+=480%", scrub: 1, pin: true, anticipatePin: 1 },
      });

      // 1. The headline parts and the floating photos drift away.
      tl.to("[data-line='0']", { xPercent: -18, opacity: 0, duration: 2.2, ease: "power2.in" }, 0)
        .to("[data-line='1']", { xPercent: 14, opacity: 0, duration: 2.2, ease: "power2.in" }, 0.15)
        .to("[data-hero-sub]", { y: -40, opacity: 0, duration: 1.4, ease: "power2.in" }, 0)
        .to("[data-wordmark]", { yPercent: -30, opacity: 0, duration: 4 }, 0);
      FLOATERS.forEach((f, i) => {
        tl.to(`[data-floater='${i}']`, { x: f.dx, y: f.dy, rotate: f.r * 3, opacity: 0, duration: 3, ease: "power2.in" }, 0.1 * i);
      });

      // 2. The frame opens to the full screen while the camera eases back.
      tl.to("[data-frame]", { clipPath: FRAME_FULL, duration: 4.5, ease: "power2.inOut" }, 0.4)
        .to("[data-frame-img]", { scale: 1, duration: 5, ease: "power1.inOut" }, 0.4)
        .to("[data-progress]", { scaleX: 1, duration: 11 }, 0);

      // 3. A render line sweeps across and turns the sketch into the finished image.
      tl.to("[data-scan]", { opacity: 1, duration: 0.3 }, 3.2)
        .to("[data-scan]", { left: "100%", duration: 3.4, ease: "power1.inOut" }, 3.2)
        .to("[data-sketch]", { clipPath: "inset(0% 0% 0% 100%)", duration: 3.4, ease: "power1.inOut" }, 3.2)
        .to("[data-scan]", { opacity: 0, duration: 0.3 }, 6.5);

      // Stage captions follow along.
      tl.to("[data-stage='0']", { opacity: 0, y: -18, duration: 0.4 }, 1.8)
        .to("[data-stage='1']", { opacity: 1, y: 0, duration: 0.4 }, 2.1)
        .to("[data-stage='1']", { opacity: 0, y: -18, duration: 0.4 }, 4.1)
        .to("[data-stage='2']", { opacity: 1, y: 0, duration: 0.4 }, 4.4)
        .to("[data-stage='2']", { opacity: 0, y: -18, duration: 0.4 }, 6.4)
        .to("[data-stage='3']", { opacity: 1, y: 0, duration: 0.4 }, 6.7);

      // 4. Studio details and the closing line settle over the finished image.
      tl.to("[data-scrim]", { opacity: 1, duration: 1.4 }, 6.4)
        .to("[data-chip]", { opacity: 1, y: 0, duration: 0.8, stagger: 0.25, ease: "power2.out" }, 6.8)
        .to("[data-final] .reveal-item", { yPercent: 0, duration: 1.2, stagger: 0.12, ease: "power3.out" }, 7.4)
        .to("[data-frame-img]", { scale: 1.08, duration: 3.6 }, 7.4)
        .to({}, { duration: 0.8 });
    });
    return () => mm.revert();
  }, []);

  // Intro after the loader.
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el || !ready || prefersReducedMotion()) return;
    const { gsap } = registerGsap();
    const ctx = gsap.context(() => {
      gsap.from("[data-line] .reveal-item", { yPercent: 110, duration: 1.3, ease: "expo.out", stagger: 0.08, delay: 0.1 });
      gsap.from("[data-frame-wrap]", { opacity: 0, scale: 0.94, duration: 1.6, ease: "expo.out" });
      gsap.from("[data-floater]", { opacity: 0, y: 60, duration: 1.4, ease: "expo.out", stagger: 0.12, delay: 0.3 });
      gsap.from("[data-hero-ui]", { opacity: 0, y: 20, duration: 1, ease: "expo.out", delay: 0.5, stagger: 0.08 });
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section ref={root} className="relative h-[100svh] min-h-[620px] overflow-hidden bg-bg" aria-label="Morphe Studio">
      {/* Soft colour fields and a drafting grid behind everything */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -left-[10%] -top-[20%] h-[70vh] w-[60vw] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--violet) 28%, transparent), transparent)" }} />
        <div className="absolute -bottom-[25%] right-[-10%] h-[70vh] w-[55vw] rounded-full opacity-60 blur-3xl" style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--coral) 24%, transparent), transparent)" }} />
        <div className="absolute left-[30%] top-[40%] h-[40vh] w-[30vw] rounded-full opacity-40 blur-3xl" style={{ background: "radial-gradient(closest-side, color-mix(in oklab, var(--teal) 22%, transparent), transparent)" }} />
        <div
          className="absolute inset-0 opacity-[0.5]"
          style={{
            backgroundImage: "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
            backgroundSize: "88px 88px",
            maskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
            WebkitMaskImage: "radial-gradient(ellipse at 30% 40%, black 20%, transparent 75%)",
          }}
        />
      </div>

      <div
        data-wordmark
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[0.16em] flex select-none justify-center font-display text-[24vw] font-light leading-none text-transparent"
        style={{ WebkitTextStroke: "1px var(--line-strong)" }}
      >
        MORPHE
      </div>

      {/* Floating photos around the frame */}
      {FLOATERS.map((f, i) => (
        <div key={f.photo} data-floater={i} className={`absolute z-[1] overflow-hidden rounded-2xl border border-white/40 shadow-lift ${f.cls}`} style={{ rotate: `${f.r}deg` }}>
          <Photo photo={f.photo} width={800} sizes="15vw" className="h-full w-full object-cover" alt="" />
        </div>
      ))}

      {/* The frame: a full-screen layer clipped to a small window, then opened up */}
      <div data-frame-wrap className="absolute inset-0 z-[2]">
        <div data-frame className="absolute inset-0 overflow-hidden" style={{ clipPath: FRAME_DESKTOP }}>
          <div data-frame-img className="absolute inset-0 will-change-transform">
            <Photo photo="twoStorey" width={2400} priority className="absolute inset-0 h-full w-full object-cover" alt="Two-storey house with large windows, shown first as a pencil sketch, then as a finished photo" />
            <div data-sketch className="absolute inset-0 bg-[#f3f1ec]">
              <Photo photo="twoStorey" width={2400} priority sketch className="absolute inset-0 h-full w-full object-cover" alt="" />
            </div>
          </div>
          <div data-scan aria-hidden="true" className="absolute inset-y-0 z-10 w-[3px] -translate-x-1/2 opacity-0" style={{ background: "var(--grad)", boxShadow: "0 0 40px 10px color-mix(in oklab, var(--violet) 55%, transparent)" }} />
          <div data-scrim className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30 opacity-0" />

          {/* Studio details shown once the render is done */}
          <div className="absolute left-5 top-24 z-10 flex flex-wrap gap-2 md:left-10 md:top-28">
            {["Sketch to render", "Contemporary", "Golden hour", "2K"].map((t) => (
              <span key={t} data-chip className="rounded-full border border-white/25 bg-white/15 px-3.5 py-1.5 text-xs font-medium text-white opacity-0 backdrop-blur-md">
                {t}
              </span>
            ))}
          </div>
          <div data-final className="absolute inset-x-0 bottom-[16%] z-10 px-5 text-center md:px-10">
            <p className="font-display text-[11vw] font-light leading-[0.95] text-white md:text-[7.5vw]">
              {["Your", "lines."].map((w) => (
                <span key={w} className="reveal-mask"><span className="reveal-item">{w}&nbsp;</span></span>
              ))}
              <br />
              {["Real", "light."].map((w) => (
                <span key={w} className="reveal-mask"><span className="reveal-item italic">{w}&nbsp;</span></span>
              ))}
            </p>
          </div>
          <div data-chip className="absolute bottom-6 right-5 z-10 flex items-center gap-3 rounded-2xl border border-white/20 bg-black/35 px-4 py-3 text-white opacity-0 backdrop-blur-md md:right-10">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#36d3bd] opacity-60" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#36d3bd]" />
            </span>
            <span className="text-xs leading-tight">
              <span className="block font-semibold">Rendered in 58 s</span>
              <span className="text-white/70">4 variations, camera unchanged</span>
            </span>
          </div>
        </div>
      </div>

      {/* Headline and actions */}
      <div className="relative z-[3] mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pb-8 pt-28 md:px-10 md:pb-10 md:pt-36">
        <div className="md:max-w-[50vw] lg:max-w-[600px]">
          <p data-hero-ui data-hero-sub className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-xs font-medium text-ink-2 shadow-soft backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-grad" /> The AI rendering studio for architects
          </p>
          <h1 aria-label="From sketch to client-ready render, in about a minute." className="font-display text-[11vw] font-light leading-[0.95] text-ink sm:text-6xl lg:text-7xl xl:text-[5.4rem]">
            <span data-line="0" className="block">
              {["From", "sketch"].map((w) => (
                <span key={w} className="reveal-mask"><span className="reveal-item">{w}&nbsp;</span></span>
              ))}
            </span>
            <span data-line="1" className="block">
              <span className="reveal-mask"><span className="reveal-item">to&nbsp;</span></span>
              <span className="reveal-mask"><span className="reveal-item text-grad pr-1 italic">client-ready</span></span>
              <span className="reveal-mask"><span className="reveal-item">&nbsp;render,</span></span>
              <span className="reveal-mask"><span className="reveal-item">&nbsp;in</span></span>
              <span className="reveal-mask"><span className="reveal-item">&nbsp;about</span></span>
              <span className="reveal-mask"><span className="reveal-item">&nbsp;a</span></span>
              <span className="reveal-mask"><span className="reveal-item">&nbsp;minute.</span></span>
            </span>
          </h1>
          <div data-hero-sub className="mt-6 max-w-md md:mt-8">
            <p data-hero-ui className="hidden text-base leading-relaxed text-muted md:block md:text-lg">
              Upload a sketch, a model view or a site photo. Keep your geometry, choose the light, and present the same day.
            </p>
            <div data-hero-ui className="mt-6 flex flex-wrap md:mt-7 items-center gap-3">
              <Link href="/studio" className="roll-host btn-grad rounded-full px-6 py-3.5 text-sm font-semibold">
                <Roll text="Open the studio" />
              </Link>
              <button type="button" onClick={() => scrollToId("workflow")} className="roll-host rounded-full border border-line-strong bg-surface/60 px-6 py-3.5 text-sm font-medium text-ink backdrop-blur hover:border-ink-2">
                <Roll text="See the workflow" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-end justify-between gap-6 max-md:hidden">
          <div data-hero-ui className="relative hidden h-20 w-full max-w-xs rounded-2xl md:block border border-line bg-surface/75 px-4 py-3 shadow-soft backdrop-blur-md">
            {STAGES.map((s, i) => (
              <div key={s.n} data-stage={i} className="absolute inset-x-4 top-3" style={{ opacity: i === 0 ? 1 : 0 }}>
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[11px] text-accent">{s.n}</span>
                  <span className="text-sm font-semibold text-ink">{s.label}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted">{s.line}</p>
              </div>
            ))}
            <div className="absolute inset-x-4 bottom-2.5 h-[2px] overflow-hidden rounded-full bg-line">
              <div data-progress className="h-full origin-left scale-x-0 bg-grad" />
            </div>
          </div>
          <button type="button" onClick={() => scrollToId("stats")} data-hero-ui className="hidden flex-col items-center gap-2 text-xs text-muted md:flex" aria-label="Scroll down">
            Scroll
            <span className="block h-12 w-px overflow-hidden bg-line-strong">
              <span className="scroll-cue block h-full w-full bg-ink" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
