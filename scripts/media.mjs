/**
 * Turns the source images in media-src/ into responsive AVIF and WebP files
 * in public/media/, and writes src/content/media.json with each image's
 * intrinsic size so the layout never shifts while images load.
 * Run after adding or changing a source image: `npm run media`.
 */
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const SRC = 'media-src';
const OUT = 'public/media';
const WIDTHS = [480, 960, 1600];

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const manifest = {};
for (const file of (await readdir(SRC)).sort()) {
  const { name } = parse(file);
  const image = sharp(join(SRC, file));
  const { width, height } = await image.metadata();
  const widths = WIDTHS.filter((w) => w < width).concat(Math.min(width, WIDTHS.at(-1)));
  const unique = [...new Set(widths)];
  for (const w of unique) {
    const resized = sharp(join(SRC, file)).resize({ width: w });
    await resized
      .clone()
      .avif({ quality: 52, effort: 6 })
      .toFile(join(OUT, `${name}-${w}.avif`));
    await resized
      .clone()
      .webp({ quality: 78 })
      .toFile(join(OUT, `${name}-${w}.webp`));
  }
  manifest[name] = { width, height, widths: unique };
  console.log(`${name}: ${unique.join(', ')}`);
}
await writeFile('src/content/media.json', `${JSON.stringify(manifest, null, 2)}\n`);
