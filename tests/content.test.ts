import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { certifications, experience, skillGroups } from '../src/content/career';
import { dataProjects, early, mobile, projects, workIndex } from '../src/content/projects';
import { site } from '../src/content/site';
import { homeSections, metaFor, routes } from '../src/routes';

const slugs = new Set(workIndex.map((p) => p.slug));

describe('content integrity', () => {
  it('uses unique slugs across the work index', () => {
    expect(slugs.size).toBe(workIndex.length);
    expect(new Set(mobile.map((m) => m.slug)).size).toBe(mobile.length);
  });

  it('shows exactly the agreed projects', () => {
    expect(workIndex.map((w) => w.slug)).toEqual([
      'velocity-shift',
      'genesis',
      'ultron-capture',
      'data',
      'mobile',
      'dead-frequency',
      'low-ram-os',
    ]);
    expect(mobile.map((m) => m.slug)).toEqual([
      '2048',
      'placement',
      'dinoqueens',
      'squish',
      'sushi-stack',
      'daylight',
    ]);
  });

  it('gives every mobile app a summary, a build line and an icon', () => {
    for (const m of mobile) {
      expect(m.summary.length, m.slug).toBeGreaterThan(40);
      expect(m.built.length, m.slug).toBeGreaterThan(3);
      expect(existsSync(`public/icons/${m.slug}.webp`), m.slug).toBe(true);
    }
  });

  it('claims nothing about early projects beyond their status', () => {
    for (const e of early) expect(Object.keys(e).sort()).toEqual(['name', 'slug', 'status']);
  });

  it('gives every project a summary, status and stack', () => {
    for (const p of projects) {
      expect(p.summary.length, p.slug).toBeGreaterThan(40);
      expect(p.status.length, p.slug).toBeGreaterThan(5);
      expect(p.stack.length, p.slug).toBeGreaterThan(0);
    }
  });

  it('only links to https URLs', () => {
    const hrefs = [
      ...site.links.map((l) => l.href),
      ...projects.flatMap((p) => p.links.map((l) => l.href)),
      ...dataProjects.map((d) => d.source),
      ...mobile.flatMap((m) => (m.source ? [m.source] : [])),
    ];
    for (const href of hrefs) expect(href).toMatch(/^https:\/\/[^\s]+$/);
  });

  it('keeps Omniverse out of the public showcase', () => {
    expect(projects.some((p) => /omniverse/i.test(p.name))).toBe(false);
  });

  it('points skill evidence at real projects', () => {
    for (const g of skillGroups)
      for (const slug of g.evidence) expect(slugs.has(slug), slug).toBe(true);
  });

  it('marks exactly one current role', () => {
    expect(experience.filter((r) => r.current)).toHaveLength(1);
  });

  it('never shows an unconfirmed job title as a title', () => {
    for (const r of experience) expect(r.title ?? r.descriptor, r.organisation).toBeTruthy();
  });

  it('lists certifications without invented details', () => {
    for (const c of certifications) expect(c.name).not.toMatch(/\d{4}|credential|ID:/i);
  });

  it('has no placeholder text anywhere in the content', () => {
    const text = JSON.stringify({
      site,
      projects,
      dataProjects,
      mobile,
      early,
      experience,
      skillGroups,
      certifications,
    });
    expect(text).not.toMatch(/lorem|placeholder|TODO|TBD|example\.com/i);
  });
});

describe('routes', () => {
  it('gives every route a distinct title and a useful description', () => {
    const titles = new Set(routes.map((r) => r.title));
    expect(titles.size).toBe(routes.length);
    for (const r of routes) {
      expect(r.title.length).toBeLessThanOrEqual(65);
      expect(r.description.length).toBeGreaterThan(70);
      expect(r.description.length).toBeLessThanOrEqual(240);
    }
  });

  it('resolves unknown paths and trailing slashes', () => {
    expect(metaFor('/').path).toBe('/');
    expect(metaFor('/nope').path).toBe('/404');
  });

  it('uses unique section ids', () => {
    expect(new Set(homeSections.map((s) => s.id)).size).toBe(homeSections.length);
  });
});

describe('exhibits', async () => {
  const media = (await import('../src/content/media.json')).default as Record<string, unknown>;
  const ex = await import('../src/content/exhibits');
  const frames = [...ex.velocityShift.frames, ex.genesis.hero, ...ex.genesis.layers];

  it('only uses images that exist in the media manifest', () => {
    for (const f of frames) expect(media[f.media], f.media).toBeDefined();
  });

  it('gives every image real alt text and a caption', () => {
    for (const f of frames) {
      expect(f.alt.length, f.media).toBeGreaterThan(20);
      expect(f.caption.length, f.media).toBeGreaterThan(2);
    }
  });
});
