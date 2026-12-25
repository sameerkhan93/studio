// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));

import { Landing } from "@/components/landing/Landing";
import { Preloader } from "@/components/landing/Preloader";
import { ThemeToggle, themeBootScript } from "@/components/ThemeToggle";

class RO {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function matchMediaStub(reduced: boolean) {
  return (q: string) => ({
    matches: q.includes("reduce") ? reduced : false,
    media: q,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  });
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", RO);
  vi.stubGlobal("IntersectionObserver", RO);
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.dataset.theme = "dark";
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("landing page", () => {
  it("renders every section and links into the studio (reduced motion)", () => {
    vi.stubGlobal("matchMedia", matchMediaStub(true));
    window.matchMedia = matchMediaStub(true) as unknown as typeof window.matchMedia;
    render(<Landing />);
    expect(screen.getByRole("heading", { level: 1, name: /From sketch to client-ready render/ })).toBeTruthy();
    for (const h of [
      /The detail stays yours/,
      /One project, start to finish/,
      /Before, after, and everything/,
      /Four steps\. No render farm/,
      /Made for people who draw buildings/,
      /Your next presentation starts/,
    ]) {
      expect(screen.getByRole("heading", { level: 2, name: h })).toBeTruthy();
    }
    // Architects section walks through five stages, each linking to real tools.
    expect(screen.getByText("Brief and first sketch")).toBeTruthy();
    expect(screen.getByText("The presentation")).toBeTruthy();
    const toolLinks = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(toolLinks).toContain("/tools/sketch-to-render");
    expect(toolLinks).toContain("/studio");
    // The intro loader is skipped when motion is reduced.
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("switches the showcase slide from the numbered list", () => {
    window.matchMedia = matchMediaStub(true) as unknown as typeof window.matchMedia;
    render(<Landing />);
    const nav = screen.getByRole("navigation", { name: "Showcase" });
    const day = Array.from(nav.querySelectorAll("button")).find((b) => b.textContent?.includes("Day to dusk"))!;
    fireEvent.click(day);
    expect(day.getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("link", { name: /Try day to dusk/ })).toBeTruthy();
  });

  // jsdom has no layout, so ScrollTrigger can't run here; the loader alone uses a plain timeline.
  it("shows the intro loader on a first visit with motion on, and not on the next", () => {
    window.matchMedia = matchMediaStub(false) as unknown as typeof window.matchMedia;
    const onDone = vi.fn();
    const first = render(<Preloader onDone={onDone} />);
    expect(screen.getByRole("progressbar", { name: "Loading Morphe Studio" })).toBeTruthy();
    first.unmount();
    sessionStorage.setItem("morphe-intro-seen", "1");
    render(<Preloader onDone={onDone} />);
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(onDone).toHaveBeenCalled();
  });
});

describe("theme switch", () => {
  it("flips between dark and light and remembers the choice", () => {
    render(<ThemeToggle />);
    const btn = screen.getByRole("button", { name: /Switch to light theme/ });
    fireEvent.click(btn);
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(localStorage.getItem("morphe-theme")).toBe("light");
    fireEvent.click(screen.getByRole("button", { name: /Switch to dark theme/ }));
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  it("boot script applies a saved theme before paint", () => {
    window.matchMedia = matchMediaStub(false) as unknown as typeof window.matchMedia;
    localStorage.setItem("morphe-theme", "light");
    new Function(themeBootScript)();
    expect(document.documentElement.dataset.theme).toBe("light");
  });
});
