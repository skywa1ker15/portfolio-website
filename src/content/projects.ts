/**
 * Projects, as verified against each repository and its documentation on
 * 9 Dec 2026. Status lines describe what exists, never what is planned.
 * Projects without public material yet are listed by name only.
 */

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  slug: string;
  name: string;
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

/** The projects shown in depth. */
export const projects: Project[] = [
  {
    slug: 'velocity-shift',
    name: 'Velocity: Shift',
    tagline: 'Browser movement game',
    summary:
      'A first-person movement game for the browser: sprint, slide, dash, wall-run and vault through shifting courses, then race your own ghost.',
    status: 'Live and playable in the browser',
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
    tagline: 'Artificial-life world',
    summary:
      'A persistent artificial world that advances three times a day, whether or not anyone is watching. Creatures carry genomes, hunt, graze, breed, learn and evolve into new kinds.',
    status: 'Live: phases 1 to 3 of 8 deployed, with learning and creature visuals',
    live: true,
    stack: ['TypeScript', 'Three.js', 'GitHub Actions', 'GitHub Pages'],
    links: [
      { label: 'Visit the island', href: 'https://skywa1ker15.github.io/Genisis/' },
      { label: 'Daily timeline', href: 'https://skywa1ker15.github.io/Genisis/timeline.html' },
      { label: 'Source', href: 'https://github.com/skywa1ker15/Genisis' },
    ],
  },
  {
    slug: 'ultron-capture',
    name: 'Ultron Capture',
    tagline: 'AI knowledge vault',
    summary:
      'An Android knowledge organiser. Drop in thoughts, research, code or links and it files, titles, tags and links each one into a vault you can search by meaning, explore as a graph and export to Obsidian.',
    status: 'Installable APK, built and tested on every push',
    live: true,
    stack: ['Kotlin', 'Jetpack Compose', 'Room and SQLite', 'WorkManager', 'GitHub Actions'],
    links: [{ label: 'Source', href: 'https://github.com/skywa1ker15/Ultron' }],
  },
];

export interface MobileApp {
  slug: string;
  name: string;
  kind: 'Game' | 'App';
  /** One line: what it is. */
  summary: string;
  /** What it is built with, in a few words. */
  built: string;
  /** Present when the repository is public. */
  source?: string;
}

export interface DataProject {
  slug: string;
  name: string;
  /** What was measured, taken from the repository's own report. */
  result: string;
  summary: string;
  built: string;
  source: string;
}

/** Machine learning and IT work. Results were measured on 27 Dec 2026 and can be re-run. */
export const dataSlug = 'data';
export const dataTitle = 'Machine learning and IT';
export const dataStatus = 'Every figure can be reproduced from the code';

export const dataProjects: DataProject[] = [
  {
    slug: 'ticket-classifier',
    name: 'Support ticket classifier',
    result: '91.6% accuracy across 77 topics',
    summary:
      'Works out what a customer is asking about and passes unclear tickets to a person. I replaced the first dataset after showing its labels were random.',
    built: 'Python, scikit-learn, Streamlit',
    source: 'https://github.com/skywa1ker15/Support_Ticket_Classification',
  },
  {
    slug: 'sales-forecasting',
    name: 'Sales forecasting',
    result: 'Tested over five 30-day periods',
    summary:
      'Forecasts a month of shop sales from a year of real orders. Finding and fixing a data leak showed that a simple average narrowly beats XGBoost here.',
    built: 'Python, pandas, XGBoost',
    source: 'https://github.com/skywa1ker15/sales-forecasting-ml',
  },
  {
    slug: 'cv-screening',
    name: 'CV screening',
    result: 'Ranks CVs and names the skill gaps',
    summary:
      'Scores CVs against a job description and lists which required skills each one has and is missing. Built to help a person decide, not to reject anyone.',
    built: 'Python, scikit-learn, pandas',
    source: 'https://github.com/skywa1ker15/resume-screening-system',
  },
  {
    slug: 'ticketflow',
    name: 'TicketFlow',
    result: 'IT service desk with SLA timers',
    summary:
      'Logs, prioritises and tracks support requests, with a time limit for each priority, an overdue queue, notes and a read-only API.',
    built: 'Python, Flask, SQLite',
    source: 'https://github.com/skywa1ker15/ticketflow',
  },
];

/** Android apps and games, shown briefly: none is on Google Play yet. */
export const mobileSlug = 'mobile';
export const mobileTitle = 'Mobile apps and games';
export const mobileStatus = 'Built for Android. Not on Google Play yet.';

export const mobile: MobileApp[] = [
  {
    slug: '2048',
    name: '2048: Unlocked',
    kind: 'Game',
    summary: 'A neon-arcade 2048 with six modes, ten themes and fully synthesised audio.',
    built: 'React, TypeScript, Capacitor',
    source: 'https://github.com/skywa1ker15/2048',
  },
  {
    slug: 'placement',
    name: 'Placement',
    kind: 'Game',
    summary: 'An offline block puzzle on an 8×8 board: clear rows and columns and chain combos.',
    built: 'React, TypeScript, Canvas, Capacitor',
    source: 'https://github.com/skywa1ker15/Placement',
  },
  {
    slug: 'dinoqueens',
    name: 'DinoQueens',
    kind: 'Game',
    summary:
      'A cosy queens logic puzzle: one dino in every row, column and colour region, none touching.',
    built: 'Godot 4, GDScript',
    source: 'https://github.com/skywa1ker15/DinoQueens',
  },
  {
    slug: 'squish',
    name: 'Squish',
    kind: 'Game',
    summary: 'An endless arcade run as a soft-body jelly blob you steer, squeeze, split and merge.',
    built: 'Godot 4, GDScript',
    source: 'https://github.com/skywa1ker15/Squish-',
  },
  {
    slug: 'sushi-stack',
    name: 'Sushi Stack',
    kind: 'Game',
    summary: 'A 3D tower-stacker: sushi slides in from alternating sides; tap to drop it.',
    built: 'Three.js, JavaScript, Android WebView',
    source: 'https://github.com/skywa1ker15/Sushi-Stack',
  },
  {
    slug: 'daylight',
    name: 'Daylight',
    kind: 'App',
    summary: 'A habits and routines app with a daily reset and insights. Make today count.',
    built: 'Flutter, Dart, Drift',
    source: 'https://github.com/skywa1ker15/Daylight',
  },
];

export interface EarlyProject {
  slug: string;
  name: string;
  status: string;
}

/** Named, but with nothing public to show yet. Nothing is claimed beyond the name. */
export const early: EarlyProject[] = [
  { slug: 'dead-frequency', name: 'Dead Frequency', status: 'In early development' },
  { slug: 'low-ram-os', name: 'Low RAM OS', status: 'In early development' },
];

/** Every entry of the work index, in page order. Anchors are `project-<slug>`. */
export const workIndex: { slug: string; name: string; tagline: string; state: string }[] = [
  ...projects.map((p) => ({
    slug: p.slug,
    name: p.name,
    tagline: p.tagline,
    state: p.live ? 'Live' : 'Complete',
  })),
  {
    slug: dataSlug,
    name: dataTitle,
    tagline: `${dataProjects.length} projects in Python`,
    state: 'Complete',
  },
  { slug: mobileSlug, name: mobileTitle, tagline: `${mobile.length} for Android`, state: 'Built' },
  ...early.map((e) => ({ slug: e.slug, name: e.name, tagline: e.status, state: 'Early' })),
];
