// Browser-only image helpers.

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not read that image."));
    img.src = src;
  });
}

export function fileToDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read that file."));
    r.readAsDataURL(file);
  });
}

/** Downscales to fit maxSide and re-encodes as JPEG, keeping uploads small. */
export async function normaliseImage(src: string, maxSide = 2048, quality = 0.9): Promise<string> {
  const img = await loadImage(src);
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * scale);
  const h = Math.round(img.naturalHeight * scale);
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(img, 0, 0, w, h);
  return c.toDataURL("image/jpeg", quality);
}

/** Draws the painted mask over the image in solid red, for the model to read. */
export async function compositeMarked(src: string, mask: HTMLCanvasElement): Promise<string> {
  const img = await loadImage(src);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  // Recolour the mask strokes to opaque red.
  const tint = document.createElement("canvas");
  tint.width = c.width;
  tint.height = c.height;
  const t = tint.getContext("2d")!;
  t.drawImage(mask, 0, 0, c.width, c.height);
  t.globalCompositeOperation = "source-in";
  t.fillStyle = "#ff0000";
  t.fillRect(0, 0, c.width, c.height);
  ctx.globalAlpha = 0.85;
  ctx.drawImage(tint, 0, 0);
  return c.toDataURL("image/jpeg", 0.9);
}

/** Returns true if any pixel of the canvas has been painted. */
export function canvasHasPaint(c: HTMLCanvasElement): boolean {
  const ctx = c.getContext("2d");
  if (!ctx || !c.width || !c.height) return false;
  const data = ctx.getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < data.length; i += 16) if (data[i] > 0) return true;
  return false;
}

export async function urlToDataUrl(url: string): Promise<string> {
  if (url.startsWith("data:")) {
    if (url.startsWith("data:image/svg")) {
      // Rasterise SVG (mock output) so it can be fed back in.
      const img = await loadImage(url);
      const c = document.createElement("canvas");
      c.width = img.naturalWidth || 1024;
      c.height = img.naturalHeight || 768;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL("image/jpeg", 0.9);
    }
    return url;
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error("Could not download that result.");
  return fileToDataUrl(await res.blob());
}
