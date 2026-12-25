// Downloads the studio's photos from Unsplash into public/photos so you can
// serve them from your own domain. Run: npm run photos
// Then set NEXT_PUBLIC_LOCAL_PHOTOS=1 in .env.local and restart the app.
// All photos are free to use under the Unsplash License; see CREDITS.md.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = await readFile(join(root, "lib/photos.ts"), "utf8");
const entries = [...source.matchAll(/slug: "([^"]+)",\s*file: "([^"]+)"/g)].map((m) => ({ slug: m[1], file: m[2] }));
if (!entries.length) throw new Error("No photos found in lib/photos.ts");

const outDir = join(root, "public/photos");
await mkdir(outDir, { recursive: true });
let failed = 0;
for (const { slug, file } of entries) {
  const url = `https://images.unsplash.com/${file}?fm=jpg&fit=crop&w=2400&q=82`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await writeFile(join(outDir, `${slug}.jpg`), buf);
    console.log(`saved ${slug}.jpg (${Math.round(buf.length / 1024)} KB)`);
  } catch (e) {
    failed++;
    console.error(`could not download ${slug}: ${e.message}`);
  }
}
console.log(failed ? `${failed} photo(s) failed.` : `All ${entries.length} photos saved to public/photos. Set NEXT_PUBLIC_LOCAL_PHOTOS=1 to use them.`);
process.exitCode = failed ? 1 : 0;
