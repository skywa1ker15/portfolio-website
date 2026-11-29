/**
 * Projects, as verified against each repository and its documentation on
 * 29 Nov 2026. Status lines describe what exists, never what is planned.
 * Omniverse is deliberately absent until material for it is supplied.
 */

export type ProjectTier = 'case-study' | 'workshop';

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  name: string;
  tier: ProjectTier;
  /** Two or three words: what kind of thing it is. */
  tagline: string;
  /** One line: what it is. */
  summary: string;
  /** Current state, in plain words. */
  status: string;
  /** True when someone can use it today. */
  live: boolean;
  stack: string[];
  links: ProjectLink[];
}

export const projects: Project[] = [
  {
    slug: 'velocity-shift',
    name: 'Velocity: Shift',
    tier: 'case-study',
    tagline: 'Browser movement game',
    summary:
      'A first-person movement game for the browser: sprint, slide, dash, wall-run and vault through shifting courses, then race your own ghost.',
    status: 'Live and playable, with a campaign expansion in development',
    live: true,
    stack: ['TypeScript', 'React', 'Three.js', 'Rapier physics', 'Vite', 'Vitest', 'Playwright'],
    links: [
      { label: 'Play it', href: 'https://velocity-shift.vercel.app' },
      { label: 'Source', href: 'https://github.com/skywa1ker15/velocity-shift' },
    ],
  },
  {
    slug: 'genesis',
    name: 'Genesis',
    tier: 'case-study',
    tagline: 'Artificial-life world',
    summary:
      'A persistent artificial world that evolves in the cloud every hour, whether or not anyone is watching. Creatures carry genomes, hunt, graze, breed and pass traits on.',
    status: 'Phases 1 and 2 of 8 deployed',
    live: true,
    stack: ['TypeScript', 'Three.js', 'Cloudflare Pages', 'Cloudflare D1', 'GitHub Actions'],
    links: [{ label: 'Source', href: 'https://github.com/skywa1ker15/Genisis' }],
  },
  {
    slug: 'momentum',
    name: 'Momentum',
    tier: 'case-study',
    tagline: '3D physics laboratory',
    summary:
      'A 3D physics sandbox set in an experimental laboratory: materials, joints, gravity fields, fracture, explosions and buoyancy, all acting on a real physics engine.',
    status: 'Complete: all seven development phases finished and tested',
    live: false,
    stack: ['TypeScript', 'Babylon.js', 'Havok physics', 'Vite', 'Vitest'],
    links: [{ label: 'Source', href: 'https://github.com/skywa1ker15/momentum' }],
  },
  {
    slug: 'after-hours',
    name: 'After Hours',
    tier: 'workshop',
    tagline: 'Fantasy shop-management RPG',
    summary:
      'A fantasy shop-management RPG: run a forgotten merchant shop in the town of Hollowmere by day, explore by night, and piece together what the previous owner left behind.',
    status: 'Foundation and explorable world built; gameplay is next',
    live: false,
    stack: ['Godot 4.5', 'GDScript', 'Blender', 'Python'],
    links: [],
  },
  {
    slug: 'reality-break',
    name: 'Reality Break',
    tier: 'workshop',
    tagline: 'Multiplayer physics party game',
    summary:
      'A multiplayer physics party game for Roblox: up to 12 players survive a floating arena whose laws of physics change every 25 to 40 seconds.',
    status: 'Playable core built and in testing; the experience is private',
    live: false,
    stack: ['Roblox', 'Luau', 'Rojo'],
    links: [],
  },
];
