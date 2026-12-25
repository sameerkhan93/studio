import { describe, expect, it } from "vitest";
import { decodeJobId, encodeJobId, extractOutputs, mockProvider } from "@/lib/server/providers";

const PIXEL =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

describe("providers", () => {
  it("round-trips job ids and rejects tampered ones", () => {
    const id = encodeJobId({ p: "fal", m: "video", r: "abc-123" });
    expect(decodeJobId(id)).toEqual({ p: "fal", m: "video", r: "abc-123" });
    expect(decodeJobId("not-a-token")).toBeNull();
    expect(decodeJobId(Buffer.from(JSON.stringify({ p: "fal", m: "evil", r: "x" })).toString("base64url"))).toBeNull();
  });

  it("mock mode completes at once without calling any model", async () => {
    const s = await mockProvider.submit({ model: "edit", prompt: "a <house>", images: [PIXEL], resolution: "1K", options: {} });
    expect(s.status).toBe("COMPLETED");
    expect(s.outputs?.[0].mock).toBe(true);
    expect(s.outputs?.[0].url.startsWith("data:image/svg+xml;base64,")).toBe(true);
    const svg = Buffer.from(s.outputs![0].url.split(",")[1], "base64").toString();
    expect(svg).toContain("a &lt;house&gt;");
  });

  it("returns the asked number of variations, but one for video", async () => {
    const four = await mockProvider.submit({ model: "edit", prompt: "p", images: [PIXEL], resolution: "1K", options: {}, count: 4 });
    expect(four.outputs).toHaveLength(4);
    expect(new Set(four.outputs!.map((o) => o.url)).size).toBe(4);
    const video = await mockProvider.submit({ model: "video", prompt: "p", images: [PIXEL], resolution: "1K", options: {}, count: 4 });
    expect(video.outputs).toHaveLength(1);
  });

  it("reads image, upscale and video results", () => {
    expect(extractOutputs("edit", { images: [{ url: "https://x/a.jpg" }, { url: "https://x/a2.jpg" }] })).toHaveLength(2);
    expect(extractOutputs("upscale", { image: { url: "https://x/b.jpg" } })).toEqual([{ kind: "image", url: "https://x/b.jpg" }]);
    expect(extractOutputs("video", { video: { url: "https://x/c.mp4" } })).toEqual([{ kind: "video", url: "https://x/c.mp4" }]);
    expect(extractOutputs("edit", {})).toEqual([]);
  });
});
