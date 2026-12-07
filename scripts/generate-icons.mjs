import sharp from "sharp";
import { readFile, writeFile, mkdir } from "node:fs/promises";

await mkdir("public", { recursive: true });
const svg = await readFile("app/icon.svg", "utf8");
// Raster icons have a fixed near-black background. The SVG adapts to system theme.
const raster = svg.replace(
  /<style>[\s\S]*?<\/style>/,
  "<style>.ground{fill:#080808}.mark{stroke:#F1F1EF}</style>",
);
for (const [size, paths] of [
  [180, ["app/apple-icon.png", "public/apple-touch-icon.png"]],
  [192, ["public/icon-192.png"]],
  [512, ["public/icon-512.png"]],
]) {
  const png = await sharp(Buffer.from(raster), { density: (72 * size) / 64 })
    .resize(size, size)
    .png()
    .toBuffer();
  for (const path of paths) await writeFile(path, png);
}
// ICO directory containing a 32-bit 32x32 PNG image, supported by modern browsers.
const png = await sharp(Buffer.from(raster)).resize(32, 32).png().toBuffer();
const ico = Buffer.alloc(22);
ico.writeUInt16LE(1, 2);
ico.writeUInt16LE(1, 4);
ico[6] = 32;
ico[7] = 32;
ico.writeUInt16LE(1, 10);
ico.writeUInt16LE(32, 12);
ico.writeUInt32LE(png.length, 14);
ico.writeUInt32LE(22, 18);
await writeFile("app/favicon.ico", Buffer.concat([ico, png]));
console.log(
  "Generated favicon, Apple icons, and 192px/512px app icons from app/icon.svg.",
);
