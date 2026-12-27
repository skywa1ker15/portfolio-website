import type { CSSProperties, ReactNode } from 'react';
import { genesis, ultronCapture, velocityShift } from '../content/exhibits';
import {
  dataProjects,
  dataSlug,
  dataStatus,
  dataTitle,
  early,
  mobile,
  mobileSlug,
  mobileStatus,
  mobileTitle,
  type Project,
  projects,
  workIndex,
} from '../content/projects';
import { ExternalLink } from './ExternalLink';
import { Picture } from './Picture';

function project(slug: string): Project {
  const p = projects.find((x) => x.slug === slug);
  if (!p) throw new Error(`Unknown project ${slug}`);
  return p;
}

function Status({ p }: { p: Project }) {
  return (
    <p className="status data">
      <span className="status__dot" data-live={p.live} aria-hidden="true" />
      {p.status}
    </p>
  );
}

function Stack({ p }: { p: Project }) {
  return (
    <ul className="stack data" role="list" aria-label={`${p.name} is built with`}>
      {p.stack.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Links({ p }: { p: Project }) {
  const links = p.links;
  if (links.length === 0) return null;
  return (
    <ul className="exhibit__links" role="list">
      {links.map((l) => (
        <li key={l.href}>
          <ExternalLink className="pill" href={l.href}>
            {l.label}
            <span className="visually-hidden">: {p.name}</span>
          </ExternalLink>
        </li>
      ))}
    </ul>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="points" role="list">
      {items.map((t) => (
        <li key={t} className="reveal">
          {t}
        </li>
      ))}
    </ul>
  );
}

/** Hands the reader on to the next entry of the work index. */
function NextLink({ slug }: { slug: string }) {
  const next = workIndex[workIndex.findIndex((w) => w.slug === slug) + 1];
  if (!next) return null;
  return (
    <a className="next-link" href={`#project-${next.slug}`} data-spot>
      <span className="next-link__label data">Next</span>
      <span className="next-link__name">{next.name}</span>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 5v14M6 13l6 6 6-6" />
      </svg>
    </a>
  );
}

function Shell({
  slug,
  room,
  children,
  className = '',
}: {
  slug: string;
  room: string;
  children: ReactNode;
  className?: string;
}) {
  const p = project(slug);
  return (
    <article
      id={`project-${slug}`}
      className={`exhibit ${className}`}
      style={{ '--room': room } as CSSProperties}
      aria-labelledby={`${slug}-title`}
    >
      <div className="exhibit__light" aria-hidden="true" />
      <header className="exhibit__head">
        <p className="exhibit__index data">
          {String(projects.indexOf(p) + 1).padStart(2, '0')} / {p.tagline}
        </p>
        <h3 id={`${slug}-title`} className="exhibit__name">
          <span className="mask">
            <span className="mask__inner">{p.name}</span>
          </span>
        </h3>
        <Status p={p} />
        <p className="exhibit__summary reveal">{p.summary}</p>
      </header>
      {children}
      <NextLink slug={slug} />
    </article>
  );
}

export function VelocityExhibit() {
  const p = project('velocity-shift');
  return (
    <Shell slug="velocity-shift" room={velocityShift.room} className="exhibit--vs">
      <div className="film">
        <div className="film__stage">
          <ul className="film__track" role="list" aria-label="Frames from Velocity: Shift">
            {velocityShift.frames.map((f, i) => (
              <li key={f.media} className="film__frame tilt" data-tilt>
                <Picture
                  name={f.media}
                  alt={f.alt}
                  sizes="(min-width: 60rem) 56vw, 86vw"
                  priority={i === 0}
                />
                <span className="film__caption data">{f.caption}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="exhibit__body">
        <Points items={velocityShift.points} />
        <div className="exhibit__meta">
          <Stack p={p} />
          <Links p={p} />
        </div>
      </div>
    </Shell>
  );
}

export function GenesisExhibit() {
  const p = project('genesis');
  return (
    <Shell slug="genesis" room={genesis.room} className="exhibit--genesis">
      <div className="layers">
        <figure className="layers__base wipe tilt" data-tilt>
          <Picture
            name={genesis.hero.media}
            alt={genesis.hero.alt}
            sizes="(min-width: 60rem) 70vw, 92vw"
          />
          <figcaption className="data">{genesis.hero.caption}</figcaption>
        </figure>
        {genesis.layers.map((l, i) => (
          <figure key={l.media} className={`layers__panel layers__panel--${i + 1}`}>
            <Picture name={l.media} alt={l.alt} sizes="(min-width: 60rem) 30vw, 60vw" />
            <figcaption className="data">{l.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="exhibit__body">
        <ol className="pipeline" aria-label="How the Genesis world runs">
          {genesis.pipeline.map((step) => (
            <li key={step.name} className="pipeline__step reveal">
              <span className="pipeline__name">{step.name}</span>
              <span className="pipeline__role">{step.role}</span>
            </li>
          ))}
        </ol>
        <Points items={genesis.points} />
        <div className="exhibit__meta">
          <Stack p={p} />
          <Links p={p} />
        </div>
      </div>
    </Shell>
  );
}

/** Decorative: entries joining into a graph. Positions are fixed, not data. */
const graphNodes = [
  [60, 150, 7],
  [150, 70, 10],
  [170, 210, 6],
  [270, 140, 14],
  [360, 60, 7],
  [380, 230, 9],
  [470, 150, 8],
  [560, 80, 6],
  [570, 220, 10],
  [660, 140, 7],
] as const;
const graphEdges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 3],
  [3, 4],
  [3, 5],
  [3, 6],
  [4, 7],
  [5, 8],
  [6, 7],
  [6, 8],
  [8, 9],
  [7, 9],
] as const;

export function UltronExhibit() {
  const p = project('ultron-capture');
  return (
    <Shell slug="ultron-capture" room={ultronCapture.room} className="exhibit--ultron">
      <div className="graph lit-border" data-spot aria-hidden="true">
        <img className="graph__icon" src={ultronCapture.icon} alt="" width={96} height={96} />
        <svg viewBox="0 0 720 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <defs>
            <linearGradient id="graph-stroke" gradientUnits="userSpaceOnUse" x1="0" x2="720">
              <stop offset="0" stopColor="#7c6cff" />
              <stop offset="0.55" stopColor="#ff5fa8" />
              <stop offset="1" stopColor="#ffb057" />
            </linearGradient>
          </defs>
          {graphEdges.map(([a, b], i) => (
            <line
              key={`${a}-${b}`}
              className="graph__edge"
              style={{ '--i': i } as CSSProperties}
              pathLength={1}
              x1={graphNodes[a][0]}
              y1={graphNodes[a][1]}
              x2={graphNodes[b][0]}
              y2={graphNodes[b][1]}
            />
          ))}
          {graphNodes.map(([x, y, r], i) => (
            <circle
              key={`${x}-${y}`}
              className="graph__node"
              style={{ '--i': i } as CSSProperties}
              cx={x}
              cy={y}
              r={r}
            />
          ))}
        </svg>
      </div>
      <div className="exhibit__body">
        <ol className="pipeline pipeline--4" aria-label="How a capture moves through Ultron">
          {ultronCapture.pipeline.map((step) => (
            <li key={step.name} className="pipeline__step reveal">
              <span className="pipeline__name">{step.name}</span>
              <span className="pipeline__role">{step.role}</span>
            </li>
          ))}
        </ol>
        <Points items={ultronCapture.points} />
        <div className="exhibit__meta">
          <Stack p={p} />
          <Links p={p} />
        </div>
      </div>
    </Shell>
  );
}

/** Machine learning and IT work: what was measured, then what it is. */
export function DataShelf() {
  return (
    <article
      id={`project-${dataSlug}`}
      className="exhibit shelf"
      style={{ '--room': '#58d6a4' } as CSSProperties}
      aria-labelledby="data-title"
    >
      <div className="exhibit__light" aria-hidden="true" />
      <header className="exhibit__head">
        <p className="exhibit__index data">
          {String(projects.length + 1).padStart(2, '0')} / {dataProjects.length} in Python
        </p>
        <h3 id="data-title" className="exhibit__name exhibit__name--small">
          <span className="mask">
            <span className="mask__inner">{dataTitle}</span>
          </span>
        </h3>
        <p className="status data">
          <span className="status__dot" data-live="false" aria-hidden="true" />
          {dataStatus}
        </p>
      </header>
      <ul className="shelf__grid" role="list">
        {dataProjects.map((d) => (
          <li key={d.slug} className="app-card app-card--plain lit-border reveal" data-spot>
            <div className="app-card__text">
              <h4 className="app-card__name">{d.name}</h4>
              <p className="app-card__kind data">{d.result}</p>
              <p className="app-card__summary">{d.summary}</p>
              <p className="app-card__built data">{d.built}</p>
              <ExternalLink className="app-card__link" href={d.source}>
                Source<span className="visually-hidden">: {d.name}</span>
              </ExternalLink>
            </div>
          </li>
        ))}
      </ul>
      <NextLink slug={dataSlug} />
    </article>
  );
}

/** Android apps and games, kept brief: an icon, a line and what it is built with. */
export function MobileShelf() {
  return (
    <article
      id={`project-${mobileSlug}`}
      className="exhibit shelf"
      style={{ '--room': '#ff5fa8' } as CSSProperties}
      aria-labelledby="mobile-title"
    >
      <div className="exhibit__light" aria-hidden="true" />
      <header className="exhibit__head">
        <p className="exhibit__index data">
          {String(projects.length + 2).padStart(2, '0')} / {mobile.length} for Android
        </p>
        <h3 id="mobile-title" className="exhibit__name exhibit__name--small">
          <span className="mask">
            <span className="mask__inner">{mobileTitle}</span>
          </span>
        </h3>
        <p className="status data">
          <span className="status__dot" data-live="false" aria-hidden="true" />
          {mobileStatus}
        </p>
      </header>
      <ul className="shelf__grid" role="list">
        {mobile.map((app) => (
          <li key={app.slug} className="app-card lit-border reveal" data-spot>
            <img
              className="app-card__icon"
              src={`/icons/${app.slug}.webp`}
              alt=""
              width={72}
              height={72}
              loading="lazy"
            />
            <div className="app-card__text">
              <p className="app-card__kind data">{app.kind}</p>
              <h4 className="app-card__name">{app.name}</h4>
              <p className="app-card__summary">{app.summary}</p>
              <p className="app-card__built data">{app.built}</p>
              {app.source && (
                <ExternalLink className="app-card__link" href={app.source}>
                  Source<span className="visually-hidden">: {app.name}</span>
                </ExternalLink>
              )}
            </div>
          </li>
        ))}
      </ul>
      <NextLink slug={mobileSlug} />
    </article>
  );
}

/** Projects that exist in name only so far. */
export function EarlyProjects() {
  return (
    <div className="early">
      <h3 className="early__title">In early development</h3>
      <p className="early__lead reveal">Started, with nothing public to show yet.</p>
      <ul className="early__grid" role="list">
        {early.map((e) => (
          <li
            key={e.slug}
            id={`project-${e.slug}`}
            className="early-card lit-border reveal"
            data-spot
          >
            <span className="early-card__pulse" aria-hidden="true" />
            <h4 className="early-card__name">{e.name}</h4>
            <p className="status data">
              <span className="status__dot" data-live="false" aria-hidden="true" />
              {e.status}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
