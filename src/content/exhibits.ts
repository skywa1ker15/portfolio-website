import type { MediaName } from '../components/Picture';

/**
 * What each project's exhibit shows. Every claim was checked against the
 * project's README, roadmap, changelog or dev log on 29 Nov 2026. Every
 * image is a genuine capture: Velocity: Shift frames come from its repository,
 * Genesis and Momentum frames were captured from their own production builds,
 * After Hours frames come from its project files.
 */

export interface Frame {
  media: MediaName;
  alt: string;
  caption: string;
}

export interface Readout {
  value: string;
  label: string;
}

export const velocityShift = {
  room: '#38d6e8',
  frames: [
    {
      media: 'vs-verticality',
      alt: 'First-person view climbing a neon city of violet spires toward a floating platform',
      caption: 'Verticality',
    },
    {
      media: 'vs-momentum-course',
      alt: 'Running down a synthwave canyon with a glowing grid floor toward a green crystal',
      caption: 'Momentum',
    },
    {
      media: 'vs-comic-impact',
      alt: 'A comic-book KA-THRA-BOOM lettered across the screen as crates explode on a yellow course',
      caption: 'Breakpoint, comic events',
    },
    {
      media: 'vs-cleave',
      alt: 'A sword slash cutting crates apart, with CLEAVE lettered along the cut',
      caption: 'Breakpoint, sword combat',
    },
    {
      media: 'vs-awakening',
      alt: 'Dawn light over marble ruins with a target dummy ahead on the track',
      caption: 'The Awakening',
    },
    {
      media: 'vs-corrupted-core',
      alt: 'A wireframe world of grey grids and magenta checker blocks',
      caption: 'Corrupted Core',
    },
    {
      media: 'vs-ink-falls',
      alt: 'A monochrome ink-drawn city with a single green beam marking the route',
      caption: 'Ink Falls',
    },
    {
      media: 'vs-verticality-climb',
      alt: 'Cyan and magenta towers lining a neon street seen from mid-run',
      caption: 'Verticality, mid-run',
    },
    {
      media: 'vs-results',
      alt: 'Results screen showing a time of 1.242 seconds, medal, splits and movement statistics',
      caption: 'Results: splits, medals and movement stats',
    },
  ] satisfies Frame[],
  points: [
    'Sprint, slide, dash, double jump, wall-run and vault run on one movement state machine, so every move chains into the next.',
    'A tick-accurate timer with checkpoint splits, medals and a ghost of your best run.',
    'Every sound effect and all of the music is synthesised at runtime and follows your speed.',
    'Unit tests, headless simulation tests and browser tests guard the movement feel.',
  ],
};

export const genesis = {
  room: '#5fd38d',
  hero: {
    media: 'gen-world',
    alt: 'A generated island seen from above: snow-capped mountains, lakes, rivers lined with forest and dry grassland',
    caption: 'A preview world generated on the device: year 1, day 10, 1,582 creatures',
  } satisfies Frame,
  layers: [
    {
      media: 'gen-life',
      alt: 'The Life panel listing three kinds of creature with population counts and trait bars',
      caption: 'Life: every creature is an individual',
    },
    {
      media: 'gen-environment',
      alt: 'The Environment panel showing season, temperature, rainfall, storms and biome shares',
      caption: 'Environment: climate and biomes',
    },
  ] satisfies Frame[],
  pipeline: [
    {
      name: 'GitHub Actions',
      role: 'Every hour: load the last checkpoint, simulate up to now, commit atomically',
    },
    { name: 'Cloudflare D1', role: 'Checkpoints, the chronicle, statistics and the run log' },
    {
      name: 'Pages and API',
      role: 'The 3D viewer and installable app, reading persisted state only',
    },
  ],
  points: [
    'A deterministic engine in pure TypeScript: the same snapshot and tick count always produce the same world.',
    'The world clock is tied to real time, one world year per real day, and missed runs catch up on their own.',
    'The runner uses leases and compare-and-swap commits, so overlapping runs cannot corrupt the world.',
    'Creatures carry genomes and pass traits to their young. No AI service or paid API runs at any point.',
  ],
  preview: 'https://genesis-world.pages.dev/?preview',
};

export const momentum = {
  room: '#dfe6ee',
  hero: {
    media: 'mom-test-chamber',
    alt: 'Test Chamber 01: a lit laboratory floor with stacked blocks, cylinders and spheres ready to be thrown',
    caption: 'Test Chamber 01',
  } satisfies Frame,
  frames: [
    {
      media: 'mom-gravity-lab',
      alt: 'The Gravity Laboratory with a purple gravity zone, floating objects and a field marker on the floor',
      caption: 'Gravity Laboratory',
    },
    {
      media: 'mom-destruction-arena',
      alt: 'The Destruction Arena with a wrecking ball, breakable walls and glass panes',
      caption: 'Destruction Arena',
    },
  ] satisfies Frame[],
  readouts: [
    { value: '6.6 → 2.8 ms', label: 'A 40-fragment break, after object pooling' },
    { value: '0.166 → 0.061 ms', label: 'Cost of spawning one object' },
    { value: '0.10 ms', label: 'A 200-body physics step once bodies rest' },
    { value: '8', label: 'Materials, from steel to ice' },
  ] satisfies Readout[],
  points: [
    'Havok is the single source of truth: game code applies forces and impulses and never moves bodies itself.',
    'Fracture driven by impact strength and hardness; fragments conserve mass and momentum and can break again.',
    'The physics core runs under a headless engine with the real Havok WASM, so it is tested without a GPU.',
    'A built-in benchmark measures average and 1% low frame rates and suggests a quality preset for the machine.',
  ],
  captureNote:
    'Frames captured from the production build in a headless browser with software rendering, so they show the low quality preset.',
};

export const afterHours = {
  room: '#f0a64a',
  times: [
    {
      media: 'ah-day',
      alt: 'The merchant shop by day: sunlight on honey-coloured floorboards, shelves of potions and a counter',
      caption: 'Day',
    },
    {
      media: 'ah-dusk',
      alt: 'The same shop at dusk, the light turning amber and long',
      caption: 'Dusk',
    },
    {
      media: 'ah-night',
      alt: 'The shop at night, lit by candles and a green glow from a potion stand',
      caption: 'Night',
    },
  ] satisfies Frame[],
  built: [
    'An explorable building and street: shop floor, alchemy workshop, storeroom, living quarters, basement and Market Street, each lit for day and night.',
    'Every sprite is rendered from the project’s own Blender scripts, with colour, normal and shadow passes. No third-party art.',
    'A mystery told by the rooms: the grandfather’s journal, two clocks stopped at midnight, and a sealed basement door gouged from the inside.',
  ],
  planned:
    'Planned, not built yet: the player character and interaction come next, then the story, night exploration and combat.',
};

export const realityBreak = {
  built:
    'Built and in testing: the lobby, matchmaking, arena, round timer, elimination and an overtime where the void rises.',
  planned:
    'Planned: twenty reality events, from gravity flips to vanishing platforms and shrinking players.',
};
