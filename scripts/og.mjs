/**
 * Draws public/og.jpg, the card shown when the site is shared. It uses the
 * site's own faces and the same idea as the hero: the name built from dots,
 * the last of them still arriving. Needs Chrome, like the browser tests.
 * Run after changing the name or role: `npm run og`.
 */
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const font = async (pkg, file) =>
  (await readFile(`node_modules/@fontsource-variable/${pkg}/files/${file}`)).toString('base64');
const doto = await font('doto', 'doto-latin-full-normal.woff2');
const display = await font('bricolage-grotesque', 'bricolage-grotesque-latin-opsz-normal.woff2');
const body = await font('geist', 'geist-latin-wght-normal.woff2');

// The facts come from the same file the site reads.
const content = await readFile('src/content/site.ts', 'utf8');
const fact = (key) => content.match(new RegExp(`\\b${key}:\\s*'([^']+)'`))?.[1];
const [first, last] = fact('name').split(' ');
const face = (name, data, weight) =>
  `@font-face{font-family:${name};font-weight:${weight};src:url(data:font/woff2;base64,${data})}`;

const html = `<!doctype html><style>
${face('Dot', doto, '100 900')}${face('Show', display, '200 800')}${face('Text', body, '100 900')}
body{margin:0;background:#0b0a14}canvas{display:block}
</style><canvas id="c" width="1200" height="630"></canvas>`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
await page.evaluate(
  async ({ first, last, role, url }) => {
    const c = document.getElementById('c');
    const g = c.getContext('2d');
    for (const f of ['300 200px Dot', '600 40px Show', '400 28px Text'])
      await document.fonts.load(f);
    const glow = (x, y, r, colour) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, colour);
      q.addColorStop(1, 'transparent');
      g.fillStyle = q;
      g.fillRect(0, 0, 1200, 630);
    };
    g.fillStyle = '#0b0a14';
    g.fillRect(0, 0, 1200, 630);
    glow(120, 520, 620, 'rgba(91,61,245,.34)');
    glow(1080, 90, 560, 'rgba(255,95,168,.24)');
    glow(900, 640, 420, 'rgba(255,176,87,.12)');

    let seed = 815;
    const random = () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const stops = [
      [179, 168, 255],
      [255, 143, 193],
      [255, 201, 138],
    ];
    const colour = (k) => {
      const x = Math.min(Math.max(k, 0), 1) * 2;
      const i = Math.min(Math.floor(x), 1);
      return `rgb(${stops[i].map((v, n) => Math.round(v + (stops[i + 1][n] - v) * (x - i))).join(' ')})`;
    };

    // Find every dot of the name, then draw each one as its own light.
    const o = document.createElement('canvas');
    o.width = 1200;
    o.height = 630;
    const q = o.getContext('2d', { willReadFrequently: true });
    q.font = '300 250px Dot';
    q.fillStyle = '#fff';
    q.fillText(first.toUpperCase(), 52, 232);
    q.fillText(last.toUpperCase(), 52, 432);
    const d = q.getImageData(0, 0, 1200, 630).data;
    const seen = new Uint8Array(1200 * 630);
    for (let s = 0; s < seen.length; s++) {
      if (seen[s] || d[s * 4 + 3] < 110) continue;
      const stack = [s];
      seen[s] = 1;
      let sx = 0;
      let sy = 0;
      let n = 0;
      while (stack.length) {
        const p = stack.pop();
        const x = p % 1200;
        sx += x;
        sy += (p - x) / 1200;
        n++;
        for (const k of [p - 1, p + 1, p - 1200, p + 1200])
          if (!seen[k] && d[k * 4 + 3] >= 110) {
            seen[k] = 1;
            stack.push(k);
          }
      }
      if (n < 8) continue;
      const x = sx / n;
      const y = sy / n;
      g.fillStyle = colour(x / 1080);
      g.globalAlpha = 0.55;
      g.filter = 'blur(13px)';
      g.beginPath();
      g.arc(x, y, 12, 0, 7);
      g.fill();
      g.filter = 'none';
      g.globalAlpha = 1;
      g.beginPath();
      g.arc(x, y, 10.4, 0, 7);
      g.fill();
    }
    // Dots still on their way in
    for (let i = 0; i < 150; i++) {
      const k = random() ** 0.6;
      const x = 900 + k * 300 - random() * 120;
      const y = 40 + random() * 440;
      g.fillStyle = colour(0.55 + random() * 0.45);
      g.globalAlpha = 0.25 + random() * 0.65;
      g.beginPath();
      g.arc(x, y, 1.5 + random() * 5, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
    g.fillStyle = '#efecf7';
    g.font = '600 44px Show';
    g.letterSpacing = '-0.8px';
    g.fillText(role, 60, 562);
    g.letterSpacing = '0px';
    g.font = '400 28px Text';
    g.fillStyle = '#a09cb5';
    g.textAlign = 'right';
    g.fillText(url.replace('https://', ''), 1140, 562);
  },
  { first, last, role: fact('role'), url: fact('url') },
);
await page.screenshot({ path: 'public/og.jpg', type: 'jpeg', quality: 88 });
await browser.close();
console.log('wrote public/og.jpg');
