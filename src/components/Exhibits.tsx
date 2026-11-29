import { type CSSProperties, type ReactNode, useState } from 'react';
import { afterHours, genesis, momentum, realityBreak, velocityShift } from '../content/exhibits';
import { type Project, projects } from '../content/projects';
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

function Links({ p, extra }: { p: Project; extra?: { label: string; href: string }[] }) {
  const links = [...(extra ?? []), ...p.links];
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
          <Links p={p} extra={[{ label: 'Open a preview world', href: genesis.preview }]} />
        </div>
      </div>
    </Shell>
  );
}

export function MomentumExhibit() {
  const p = project('momentum');
  return (
    <Shell slug="momentum" room={momentum.room} className="exhibit--momentum">
      <div className="bench">
        <figure className="bench__main wipe tilt" data-tilt>
          <Picture
            name={momentum.hero.media}
            alt={momentum.hero.alt}
            sizes="(min-width: 60rem) 62vw, 92vw"
          />
          <figcaption className="data">{momentum.hero.caption}</figcaption>
        </figure>
        <dl className="readouts">
          {momentum.readouts.map((r) => (
            <div key={r.label} className="readout reveal">
              <dt>{r.label}</dt>
              <dd>{r.value}</dd>
            </div>
          ))}
        </dl>
        {momentum.frames.map((f) => (
          <figure key={f.media} className="bench__side wipe">
            <Picture name={f.media} alt={f.alt} sizes="(min-width: 60rem) 30vw, 92vw" />
            <figcaption className="data">{f.caption}</figcaption>
          </figure>
        ))}
      </div>
      <p className="capture-note data">{momentum.captureNote}</p>
      <div className="exhibit__body">
        <Points items={momentum.points} />
        <div className="exhibit__meta">
          <Stack p={p} />
          <Links p={p} />
        </div>
      </div>
    </Shell>
  );
}

const timeNames = ['Day', 'Dusk', 'Night'] as const;

export function AfterHoursExhibit() {
  const p = project('after-hours');
  const [t, setT] = useState(0);
  const name = timeNames[Math.round(t)] ?? 'Day';
  return (
    <Shell slug="after-hours" room={afterHours.room} className="exhibit--workshop exhibit--ah">
      <figure
        className="daynight"
        style={{ '--dusk': Math.min(t, 1), '--night': Math.max(t - 1, 0) } as CSSProperties}
        onPointerMove={(e) => {
          if (e.pointerType !== 'mouse') return;
          const r = e.currentTarget.getBoundingClientRect();
          setT(Math.min(Math.max(((e.clientX - r.left) / r.width) * 2, 0), 2));
        }}
      >
        {afterHours.times.map((f) => (
          <Picture
            key={f.media}
            name={f.media}
            alt={f.alt}
            sizes="(min-width: 60rem) 60vw, 92vw"
            className={`daynight__layer daynight__layer--${f.caption.toLowerCase()}`}
          />
        ))}
        <figcaption className="daynight__controls">
          <label className="data" htmlFor="ah-time">
            Time of day: <output htmlFor="ah-time">{name}</output>
          </label>
          <input
            id="ah-time"
            type="range"
            min={0}
            max={2}
            step={0.01}
            value={t}
            aria-valuetext={name}
            onChange={(e) => setT(Number(e.target.value))}
          />
        </figcaption>
      </figure>
      <div className="exhibit__body">
        <Points items={afterHours.built} />
        <p className="planned reveal">{afterHours.planned}</p>
        <div className="exhibit__meta">
          <Stack p={p} />
        </div>
      </div>
    </Shell>
  );
}

export function RealityBreakExhibit() {
  const p = project('reality-break');
  const letters = [...'Gravity is optional'];
  return (
    <Shell slug="reality-break" room="#b48cff" className="exhibit--workshop exhibit--rb">
      <p className="unstable" aria-hidden="true">
        {letters.map((ch, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: letters are static and ordered
            key={i}
            className="unstable__letter"
            style={{ '--i': i, '--r': ((i * 37) % 11) / 10 - 0.5 } as CSSProperties}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </p>
      <div className="exhibit__body">
        <Points items={[realityBreak.built]} />
        <p className="planned reveal">{realityBreak.planned}</p>
        <div className="exhibit__meta">
          <Stack p={p} />
        </div>
      </div>
    </Shell>
  );
}
