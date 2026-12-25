// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// jsdom has no image decoding or 2D canvas, so stand in for the browser image helpers.
vi.mock("@/lib/image-client", () => ({
  loadImage: async () => ({ naturalWidth: 800, naturalHeight: 600 }),
  fileToDataUrl: async () => "data:image/png;base64,AAAA",
  normaliseImage: async (src: string) => src.replace("image/png", "image/jpeg"),
  compositeMarked: async () => "data:image/jpeg;base64,MARKED",
  canvasHasPaint: () => false,
  urlToDataUrl: async (u: string) => u,
}));
vi.mock("next/navigation", () => ({ usePathname: () => "/tools/exterior-render" }));

import { Sidebar } from "@/components/Sidebar";
import { Workspace } from "@/components/workspace/Workspace";

class RO {
  observe() {}
  disconnect() {}
}

const png = () => new File([new Uint8Array([1, 2, 3])], "house.png", { type: "image/png" });

function mockJobs(count: number) {
  const fetchMock = vi.fn(async () =>
    new Response(
      JSON.stringify({
        jobId: "mock",
        status: "COMPLETED",
        outputs: Array.from({ length: count }, (_, i) => ({ kind: "image", url: `data:image/svg+xml;base64,R${i}`, mock: true, note: "Demo mode" })),
      }),
      { status: 200, headers: { "Content-Type": "application/json" } },
    ),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", RO);
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("tool workspace", () => {
  it("shows the tool intro on an empty canvas and blocks generation until an upload", () => {
    render(<Workspace toolId="exterior-render" accessCodeRequired={false} />);
    expect(screen.getByText(/Your building stays/)).toBeTruthy();
    expect(screen.getByText("Upload a building image to start")).toBeTruthy();
    expect((screen.getByRole("button", { name: /Generate/ }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("uploads, generates variations, and lets you pick and compare them", async () => {
    const fetchMock = mockJobs(3);
    const { container } = render(<Workspace toolId="exterior-render" accessCodeRequired={false} />);
    const input = container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [png()] } });
    await screen.findByRole("option", { name: /Original/ });

    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Variations per run" })).getByRole("radio", { name: "3" }));
    fireEvent.click(within(screen.getByRole("radiogroup", { name: "Style" })).getByRole("radio", { name: "Brutalist concrete" }));
    expect(screen.getByRole("button", { name: /Generate/ }).textContent).toContain("about $0.24");
    fireEvent.click(screen.getByRole("button", { name: /Generate/ }));

    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(4));
    const body = JSON.parse((fetchMock.mock.calls[0] as any)[1].body);
    expect(body).toMatchObject({ toolId: "exterior-render", variations: 3, style: "Brutalist concrete", includes: ["landscaping"] });
    expect(body.image).toMatch(/^data:image\/jpeg/);

    // First variation is selected, compare is on and the before/after slider shows.
    expect(screen.getAllByRole("option")[1].getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Before")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("option")[3]);
    expect(screen.getAllByRole("option")[3].getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("Demo mode")).toBeTruthy();
  });

  it("asks you to paint before an edit runs", async () => {
    mockJobs(1);
    const { container } = render(<Workspace toolId="image-edit" accessCodeRequired={false} />);
    fireEvent.change(container.querySelector('input[type="file"]') as HTMLInputElement, { target: { files: [png()] } });
    await screen.findByRole("option", { name: /Original/ });
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "replace the sofa" } });
    fireEvent.click(screen.getByRole("button", { name: /Generate/ }));
    expect((await screen.findByRole("alert")).textContent).toMatch(/Paint over the area/);
    expect(screen.getByRole("button", { name: /Paint/ }).getAttribute("aria-pressed")).toBe("true");
  });

  it("runs text-to-image with no upload once there is a description", async () => {
    mockJobs(2);
    render(<Workspace toolId="text-to-image" accessCodeRequired={false} />);
    expect(screen.getByText(/Describe your concept/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "a cliffside villa" } });
    fireEvent.click(screen.getByRole("button", { name: /Generate/ }));
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
  });

  it("shows server errors on the canvas", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ error: "Model is busy." }), { status: 502 })));
    render(<Workspace toolId="text-to-image" accessCodeRequired={false} />);
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "x" } });
    fireEvent.click(screen.getByRole("button", { name: /Generate/ }));
    expect((await screen.findByRole("alert")).textContent).toContain("Model is busy.");
  });
});

describe("side menu", () => {
  it("lists every tool and marks the open one", () => {
    render(<Sidebar mode="mock" />);
    const nav = screen.getByRole("navigation", { name: "Tools" });
    expect(within(nav).getAllByRole("link").length).toBe(16);
    expect(within(nav).getByRole("link", { name: /Exterior render/ }).className).toContain("bg-ink");
    expect(screen.getByText(/Demo mode/)).toBeTruthy();
  });
});
