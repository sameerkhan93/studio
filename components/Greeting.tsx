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
      <p className="text-sm text-stone-500">{date || "\u00a0"}</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight md:text-4xl">{hello}</h1>
      <p className="mt-2 text-stone-400">Pick a tool, drop in an image, and shape the render on the canvas.</p>
    </div>
  );
}
