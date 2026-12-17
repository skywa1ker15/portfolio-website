# Rushil Byroo — portfolio

Personal portfolio of Rushil Byroo: AI and automation specialist, and builder of simulations, games and tools.

Production: https://rushilbyroo.pages.dev (not yet deployed)

## Stack

React 19, TypeScript, Vite. Every route is prerendered to static HTML at build time, so the site needs no server and every page has its own title, description and social preview. Fonts are self-hosted. No trackers, no paid services, no runtime APIs.

## Develop

Requires Node 22+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run check      # lint + typecheck + unit tests + production build
npm run e2e        # browser checks against the build (needs Chrome; set CHROME_PATH if not at /usr/bin/google-chrome)
npm run preview    # serve dist/ on http://localhost:4173
```

## Where things live

| Path | What |
|---|---|
| `src/content/` | Every fact the site states: identity, links, projects, experience, skills, education. Edit here to update the site. |
| `src/content/services.ts` | The services page: packages, process and principles. Set a package's `price` to show it; until then the page says each job gets a fixed quote. |
| `src/demos/` | The logic behind the two services demos (inbox triage, invoice capture), with their made-up sample data |
| `src/motion/` | Motion graphics: the maths they share, the dots behind the name, and the Ultron Capture scene, drawn from the time alone |
| `src/routes.ts` | Pages, their titles and descriptions, and the home page sections |
| `src/styles/tokens.css` | Colour, gradient, type, spacing and motion tokens |
| `src/styles/theme.css` | Where the gradient is applied, plus the mobile shelf and early-project cards |
| `src/styles/shell.css` | Layout and components |
| `public/og.jpg` | The card shown when the site is shared; `npm run og` redraws it after a change of name or role |
| `media-src/icons/` | App icons; `npm run icons` writes them to `public/icons/` |
| `scripts/prerender.mjs` | Writes static HTML per route, `404.html` and `sitemap.xml` |
| `tests/` | Content integrity tests and the browser smoke test |

### Adding the email address or CV

Set `email` in `src/content/site.ts`. For the CV, put the PDF in `public/` (for example `public/rushil-byroo-cv.pdf`) and set `cv: '/rushil-byroo-cv.pdf'`. Both are hidden until set.

## Deploy

Cloudflare Pages, building from `main`: framework Vite, build command `npm run build`, output directory `dist`. Work happens on `develop`; `main` only changes with approval.
