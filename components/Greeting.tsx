"use client";

import { useEffect, useState } from "react";

export function Greeting() {
  const [hello, setHello] = useState("Welcome back");
  const [date, setDate] = useState("");
  useEffect(() => {
    const now = new Date();
    const h = now.getHours();
    setHello(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
    setDate(now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }));
  }, []);
  return (
    <div>
      <p className="text-sm text-white/70">{date || "\u00a0"}</p>
      <h1 className="mt-2 font-display text-4xl font-light leading-none md:text-6xl">{hello}<span className="italic text-white/70">.</span></h1>
      <p className="mt-4 max-w-md text-white/80">Pick a tool, drop in an image, and shape the render on the canvas.</p>
    </div>
  );
}
