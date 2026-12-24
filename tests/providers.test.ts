import { describe, expect, it } from "vitest";
import { decodeJobId, encodeJobId, extractOutput, mockProvider } from "@/lib/server/providers";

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
    expect(s.output?.mock).toBe(true);
    expect(s.output?.url.startsWith("data:image/svg+xml;base64,")).toBe(true);
    const svg = Buffer.from(s.output!.url.split(",")[1], "base64").toString();
    expect(svg).toContain("a &lt;house&gt;");
  });

  it("reads image, upscale and video results", () => {
    expect(extractOutput("edit", { images: [{ url: "https://x/a.jpg" }] })).toEqual({ kind: "image", url: "https://x/a.jpg" });
    expect(extractOutput("upscale", { image: { url: "https://x/b.jpg" } })).toEqual({ kind: "image", url: "https://x/b.jpg" });
    expect(extractOutput("video", { video: { url: "https://x/c.mp4" } })).toEqual({ kind: "video", url: "https://x/c.mp4" });
    expect(extractOutput("edit", {})).toBeNull();
  });
});
