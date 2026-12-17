/**
 * Writes one static HTML file per route from the SSR bundle, plus 404.html
 * (Cloudflare Pages serves it for unknown paths) and sitemap.xml.
 */
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const ssrDir = join(root, 'dist-ssr');
const siteUrl = 'https://rushilbyroo.pages.dev';

const { render, routes, notFoundMeta } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
);
const assets = await readdir(join(dist, 'assets'));
const displayFont = assets.find((f) => /^bricolage-grotesque-latin-opsz-normal-.*\.woff2$/.test(f));
const fontPreload = displayFont
  ? `<link rel="preload" href="/assets/${displayFont}" as="font" type="font/woff2" crossorigin />`
  : '';
const template = await readFile(join(dist, 'index.html'), 'utf8');

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function page(url, meta) {
  const { html } = render(url);
  const canonical = `${siteUrl}${meta.path === '/' ? '/' : meta.path}`;
  const head = [
    fontPreload,
    `<link rel="canonical" href="${canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Rushil Byroo" />`,
    `<meta property="og:title" content="${esc(meta.title)}" />`,
    `<meta property="og:description" content="${esc(meta.description)}" />`,
    `<meta property="og:url" content="${canonical}" />`,
    `<meta property="og:image" content="${siteUrl}/og.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Rushil Byroo, set in glowing dots" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join('\n    ');
  return template
    .replace(/<title>.*?<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(
      '<meta name="description" content="" />',
      `<meta name="description" content="${esc(meta.description)}" />`,
    )
    .replace('<!--head-->', head)
    .replace('<!--app-->', html);
}

for (const meta of routes) {
  const file = meta.path === '/' ? join(dist, 'index.html') : join(dist, meta.path, 'index.html');
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, page(meta.path, meta));
  console.log(`prerendered ${meta.path}`);
}

const notFound = page('/__not-found__', notFoundMeta).replace(
  '<link rel="canonical"',
  '<meta name="robots" content="noindex" />\n    <link rel="canonical"',
);
await writeFile(join(dist, '404.html'), notFound);
console.log('prerendered 404.html');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map((r) => `  <url><loc>${siteUrl}${r.path}</loc></url>`).join('\n')}
</urlset>
`;
await writeFile(join(dist, 'sitemap.xml'), sitemap);
await rm(ssrDir, { recursive: true, force: true });
console.log('wrote sitemap.xml');
