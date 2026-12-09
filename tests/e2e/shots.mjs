/** Visual review: screenshots at key moments of the scroll, desktop and mobile. */
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const PORT = 4175;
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
  await mkdir('test-results/shots', { recursive: true });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });
  const only = process.argv[2];
  for (const vp of [
    { name: 'desktop', width: 1440, height: 900 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    if (only && only !== vp.name) continue;
    const page = await browser.newPage({ viewport: vp });
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await sleep(4500);
    await page.mouse.move(vp.width * 0.72, vp.height * 0.42);
    await sleep(600);
    await page.mouse.move(vp.width * 0.7, vp.height * 0.45);
    await sleep(500);
    await page.screenshot({ path: `test-results/shots/${vp.name}-01-hero.png` });
    const at = async (label, y) => {
      await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y);
      await sleep(1400);
      await page.screenshot({ path: `test-results/shots/${vp.name}-${label}.png` });
    };
    const top = (sel) =>
      page.evaluate(
        (s) => document.querySelector(s).getBoundingClientRect().top + window.scrollY,
        sel,
      );
    await at('02-morph', vp.height * 0.55);
    await at('03-practice', (await top('#practice')) - vp.height * 0.05);
    const film = await top('.film');
    await at('04-film-start', film - 60);
    await at('05-film-mid', film + vp.height * 1.2);
    await at('06-genesis', (await top('#project-genesis')) + vp.height * 0.5);
    await at('07-ultron', (await top('#project-ultron-capture')) + vp.height * 0.3);
    await at('08-mobile', (await top('#project-mobile')) + vp.height * 0.1);
    await at('08b-early', (await top('.early')) - vp.height * 0.2);
    await at('09-skills', (await top('#skills')) - 40);
    await at('10-contact', (await top('#contact')) - 40);
    await page.close();
  }
  await browser.close();
} finally {
  server.kill();
}
