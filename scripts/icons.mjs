/**
 * Turns the app icons in media-src/icons/ into 192px WebP files in
 * public/icons/. Icons are kept apart from the responsive frames that
 * scripts/media.mjs builds. Run after adding an icon: `npm run icons`.
 */
import { mkdir, readdir } from 'node:fs/promises';
import { join, parse } from 'node:path';
import sharp from 'sharp';

const SRC = 'media-src/icons';
const OUT = 'public/icons';

await mkdir(OUT, { recursive: true });
for (const file of (await readdir(SRC)).sort()) {
  const { name } = parse(file);
  await sharp(join(SRC, file))
    .resize({ width: 192, height: 192, fit: 'cover' })
    .webp({ quality: 86 })
    .toFile(join(OUT, `${name}.webp`));
  console.log(name);
}
