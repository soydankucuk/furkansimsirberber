import sharp from "sharp";
import { writeFile } from "fs/promises";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <rect fill="#111111" width="512" height="512"/>
  <text x="256" y="330" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="220" font-weight="700" fill="#c9a84c">M</text>
</svg>`;

const buf = Buffer.from(svg);

await sharp(buf).resize(192, 192).png().toFile("public/icon-192.png");
await sharp(buf).resize(512, 512).png().toFile("public/icon-512.png");

console.log("Wrote public/icon-192.png and public/icon-512.png");
