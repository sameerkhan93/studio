"use client";

import { useCallback, useState } from "react";
import { Audiences, Closing, Marquee } from "@/components/landing/Closing";
import { Hero } from "@/components/landing/Hero";
import { Journey } from "@/components/landing/Journey";
import { useSmoothScroll } from "@/components/landing/motion";
import { Nav } from "@/components/landing/Nav";
import { Preloader } from "@/components/landing/Preloader";
import { Process } from "@/components/landing/Process";
import { Showcase } from "@/components/landing/Showcase";
import { Stats } from "@/components/landing/Stats";
import { ToolStack } from "@/components/landing/ToolStack";

export function Landing() {
  useSmoothScroll();
  const [ready, setReady] = useState(false);
  const done = useCallback(() => setReady(true), []);
  return (
    <>
      <Preloader onDone={done} />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Stats />
        <Journey />
        <ToolStack />
        <Showcase />
        <Marquee />
        <Process />
        <Audiences />
        <Closing />
      </main>
    </>
  );
}
