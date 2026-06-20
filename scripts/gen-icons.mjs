// Generate PWA icons from public/favicon.svg into public/icons/
// Run with: node scripts/gen-icons.mjs
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const src = path.join(root, "public", "favicon.svg");
const outDir = path.join(root, "public", "icons");

await fs.mkdir(outDir, { recursive: true });
const svg = await fs.readFile(src);

const sizes = [
  { size: 192, name: "icon-192.png", pad: 0 },
  { size: 512, name: "icon-512.png", pad: 0 },
  // Maskable: pad ~12% so the safe zone stays inside the OS mask shape.
  { size: 512, name: "icon-512-maskable.png", pad: 64 },
];

for (const { size, name, pad } of sizes) {
  const inner = size - pad * 2;
  const img = sharp(svg)
    .resize(inner, inner)
    .extend({
      top: pad,
      bottom: pad,
      left: pad,
      right: pad,
      background: { r: 10, g: 10, b: 15, alpha: 1 }, // matches bg.DEFAULT
    })
    .png();
  await img.toFile(path.join(outDir, name));
  console.log(`✓ ${name} (${size}×${size})`);
}
