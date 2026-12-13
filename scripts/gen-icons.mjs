// Generates PNG app icons from public/icons/favicon.svg. Run: npm run icons
import sharp from 'sharp';
import { readFile } from 'node:fs/promises';

const dir = new URL('../public/icons/', import.meta.url);
const svg = await readFile(new URL('favicon.svg', dir));
// Maskable: full-bleed background, artwork inside the 80% safe zone.
const maskable = Buffer.from(
  svg.toString()
    .replace('rx="112"', 'rx="0"')
    .replace('<path', '<g transform="translate(51.2 51.2) scale(0.8)"><path')
    .replace('</svg>', '</g></svg>')
    .replace('</g>\n</g></svg>', '</g></g></svg>'),
);

const out = [
  ['icon-192.png', svg, 192],
  ['icon-512.png', svg, 512],
  ['apple-touch-icon.png', Buffer.from(svg.toString().replace('rx="112"', 'rx="0"')), 180],
  ['maskable-512.png', maskable, 512],
];
for (const [name, src, size] of out) {
  await sharp(src).resize(size, size).png().toFile(new URL(name, dir).pathname);
  console.log('wrote', name);
}
