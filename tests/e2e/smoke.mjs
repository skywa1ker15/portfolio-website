/**
 * Browser smoke test against the production build (`npm run build` first).
 * Serves dist/ with `vite preview`, then checks every viewport for console
 * errors, horizontal overflow, broken anchors, keyboard entry and the 404 page.
 * Screenshots go to test-results/.
 */
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const PORT = 4174;
const BASE = `http://127.0.0.1:${PORT}`;
const executablePath = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 },
];

const server = spawn(
  'node_modules/.bin/vite',
  ['preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  {
    stdio: 'ignore',
  },
);
const failures = [];
const check = (ok, message) => {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${message}`);
  if (!ok) failures.push(message);
};

try {
  for (let i = 0; i < 50; i++) {
    try {
      if ((await fetch(BASE)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  await mkdir('test-results', { recursive: true });
  const browser = await chromium.launch({
    executablePath,
    args: [
      '--no-sandbox',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  for (const vp of viewports) {
    for (const motion of ['no-preference', 'reduce']) {
      const page = await browser.newPage({ viewport: vp, reducedMotion: motion });
      const errors = [];
      page.on(
        'console',
        (m) =>
          m.type() === 'error' && !/GPU stall|swiftshader/i.test(m.text()) && errors.push(m.text()),
      );
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(BASE, { waitUntil: 'networkidle' });
      const tag = `${vp.name}/${motion}`;

      check(errors.length === 0, `${tag}: no console errors ${errors.join(' | ')}`);
      // What matters is whether the reader can scroll sideways, so try it.
      const overflow = await page.evaluate(() => {
        window.scrollTo({ left: 10_000, top: window.scrollY, behavior: 'instant' });
        const x = window.scrollX;
        window.scrollTo({ left: 0, top: window.scrollY, behavior: 'instant' });
        return x;
      });
      check(overflow <= 0, `${tag}: no horizontal overflow (${overflow}px)`);

      const missing = await page.evaluate(() =>
        [...document.querySelectorAll('a[href^="#"], a[href^="/#"]')]
          .map((a) => a.getAttribute('href').split('#')[1])
          .filter((id) => !document.getElementById(id)),
      );
      check(missing.length === 0, `${tag}: every in-page link has a target ${missing.join(',')}`);
      check((await page.locator('h1').count()) === 1, `${tag}: exactly one h1`);

      if (motion === 'no-preference') {
        await page.screenshot({ path: `test-results/${vp.name}-fold.png` });
        await page.screenshot({ path: `test-results/${vp.name}-full.png`, fullPage: true });
        await page.keyboard.press('Tab');
        const first = await page.evaluate(() => document.activeElement?.textContent?.trim());
        check(first === 'Skip to content', `${tag}: first Tab reaches the skip link`);
      }
      await page.close();
    }
  }

  // Motion graphics: the name is built from dots, the scene plays, pauses and rests.
  for (const motion of ['no-preference', 'reduce']) {
    const mg = await browser.newPage({ viewport: viewports[0], reducedMotion: motion });
    await mg.goto(BASE, { waitUntil: 'networkidle' });
    const moving = motion === 'no-preference';
    const name = mg.locator('.hero__name');
    check((await name.textContent())?.trim() === 'Rushil Byroo', `${motion}: name is real text`);
    check(
      ((await name.getAttribute('data-dots')) === 'live') === moving,
      `${motion}: name is ${moving ? 'drawn in dots' : 'plain type'}`,
    );
    await mg.locator('.scene__canvas').scrollIntoViewIfNeeded();
    const look = () => mg.locator('.scene__canvas').evaluate((c) => c.toDataURL());
    const changes = async () => {
      const before = await look();
      await mg.waitForTimeout(900);
      return before !== (await look());
    };
    await mg.waitForTimeout(400);
    check(
      (await changes()) === moving,
      `${motion}: scene ${moving ? 'plays' : 'rests on one frame'}`,
    );
    if (moving) {
      await mg.getByRole('button', { name: 'Pause the animation' }).click();
      await mg.waitForTimeout(100);
      check(!(await changes()), `${motion}: scene pauses`);
      await mg.getByRole('button', { name: 'Play the animation' }).click();
      check(await changes(), `${motion}: scene resumes`);
      // Read the pixels: the last instant of the loop must match the first.
      const jump = await mg.locator('.scene__canvas').evaluate((c) => {
        const g = c.getContext('2d');
        const at = (detail) => {
          c.dispatchEvent(new CustomEvent('scene:seek', { detail }));
          return g.getImageData(0, 0, c.width, c.height).data;
        };
        at(0); // settles the canvas into one drawing mode
        const [first, middle, last] = [at(0), at(8), at(14.9999)];
        // As seen: a nearly transparent pixel counts for nearly nothing, whatever its colour.
        const lit = (d, i) => (i % 4 === 3 ? d[i] : (d[i] * d[i - (i % 4) + 3]) / 255);
        const worst = (x, y) => {
          let m = 0;
          for (let i = 0; i < x.length; i++) m = Math.max(m, Math.abs(lit(x, i) - lit(y, i)));
          return Math.round(m);
        };
        return { moved: worst(first, middle), seam: worst(first, last) };
      });
      check(jump.moved > 100 && jump.seam <= 3, `scene: loops without a jump (${jump.seam})`);
    }
    await mg.close();
  }

  // Mobile menu opens, closes on Escape.
  const mobile = await browser.newPage({ viewport: viewports[2] });
  await mobile.goto(BASE);
  await mobile.getByRole('button', { name: 'Menu' }).click();
  const menuLink = mobile.locator('.menu-overlay').getByRole('link', { name: /Contact/ });
  check(await menuLink.isVisible(), 'mobile: menu shows links');
  check(
    await mobile.evaluate(() => document.activeElement?.closest('.menu-overlay') !== null),
    'mobile: focus moves into the menu',
  );
  await mobile.waitForTimeout(700);
  await mobile.screenshot({ path: 'test-results/mobile-menu.png' });
  await mobile.keyboard.press('Escape');
  check(!(await menuLink.isVisible()), 'mobile: Escape closes menu');
  check(
    await mobile.evaluate(() => document.activeElement?.textContent === 'Menu'),
    'mobile: focus returns to the menu button',
  );
  await mobile.close();

  // Prerendered 404 page.
  const nf = await browser.newPage();
  await nf.goto(`${BASE}/404.html`);
  check((await nf.title()).startsWith('Page not found'), '404: has its own title');
  check(
    await nf.getByRole('link', { name: 'Go to the home page' }).isVisible(),
    '404: offers a way home',
  );
  await nf.close();

  // Services page: prerendered, and both demos respond.
  const sv = await browser.newPage({ viewport: viewports[2] });
  const svErrors = [];
  sv.on('pageerror', (e) => svErrors.push(e.message));
  // With the slash, as Cloudflare Pages serves it; the preview server sends the home page without it.
  await sv.goto(`${BASE}/services/`, { waitUntil: 'networkidle' });
  check((await sv.title()).startsWith('AI automation'), 'services: has its own title');
  check((await sv.locator('h1').count()) === 1, 'services: exactly one h1');
  await sv.getByRole('button', { name: /Grace/ }).click();
  check(
    (await sv.locator('#triage .demo__facts').textContent())?.includes('Complaint'),
    'services: inbox demo sorts a complaint',
  );
  await sv.getByRole('button', { name: /with an error/ }).click();
  check(
    (await sv.locator('#capture .demo__verdict').textContent())?.startsWith('Hold'),
    'services: invoice demo catches the mistake',
  );
  check(svErrors.length === 0, `services: no page errors ${svErrors.join(' | ')}`);
  await sv.close();

  // Prerendered HTML carries the real content and metadata without JavaScript.
  const html = await (await fetch(BASE)).text();
  check(
    html.includes('Ultron Capture') && html.includes('Mobile apps and games'),
    'html: content is prerendered',
  );
  check(/<meta name="description" content="Rushil Byroo is/.test(html), 'html: description set');
  check(html.includes('og:title'), 'html: Open Graph tags present');
  const card = html.match(/og:image" content="https:\/\/[^/]+(\/[^"]+)"/)?.[1];
  const image = card && (await fetch(BASE + card));
  check(image?.headers.get('content-type') === 'image/jpeg', 'html: share image exists');

  await browser.close();
} finally {
  server.kill();
}

console.log(failures.length ? `\n${failures.length} failed` : '\nall checks passed');
process.exit(failures.length ? 1 : 0);
