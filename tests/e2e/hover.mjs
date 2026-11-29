/** Visual review of pointer effects: lit name, lit borders, project row reveal, statement band. */
import { spawn } from 'node:child_process';
import { chromium } from 'playwright-core';

const PORT = 4176;
const BASE = `http://127.0.0.1:${PORT}`;
const server = spawn(
  'node_modules/.bin/vite',
  ['preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
  { stdio: 'ignore' },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  for (let i = 0; i < 150; i++) {
    try {
      if ((await fetch(BASE)).ok) break;
    } catch {}
    await sleep(200);
  }
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await sleep(4000);
  const box = await page.locator('.hero__line').first().boundingBox();
  await page.mouse.move(box.x + box.width * 0.35, box.y + box.height * 0.5, { steps: 8 });
  await sleep(700);
  await page.screenshot({ path: 'test-results/shots/fx-01-hero-hover.png' });
  const shoot = async (sel, name, hover = true, block = 'center') => {
    await page.evaluate(
      ([s, b]) => document.querySelector(s).scrollIntoView({ block: b, behavior: 'instant' }),
      [sel, block],
    );
    await sleep(900);
    if (hover) {
      const b = await page.locator(sel).first().boundingBox();
      await page.mouse.move(b.x + b.width * 0.3, b.y + Math.min(b.height * 0.4, 120), { steps: 6 });
      await sleep(900);
    }
    await page.screenshot({ path: `test-results/shots/fx-${name}.png` });
  };
  await shoot('.practice__side', '02-card');
  await shoot('.project-index__row:nth-child(1)', '03-index', true);
  await page.mouse.move(10, 10);
  await shoot('.project-index__list li:nth-child(2) .project-index__row', '03-index', true);
  await shoot('.statement', '04-statement', false);
  await shoot('.contact__banner', '05-contact');
  await shoot('#experience', '06-ghost', false, 'start');
  await browser.close();
} finally {
  server.kill();
}
