import type { MediaName } from '../components/Picture';

/**
 * What each project's exhibit shows. Every claim was checked against the
 * project's README or project-state notes on 9 Dec 2026. Every image is a
 * genuine capture: Velocity: Shift frames come from its repository, Genesis
 * frames were captured from its own production build during era 1.
 */

export interface Frame {
  media: MediaName;
  alt: string;
  caption: string;
}

export const velocityShift = {
  room: '#4cc9ff',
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
  room: '#5fe3a1',
  hero: {
    media: 'gen-world',
    alt: 'A generated island seen from above: snow-capped mountains, lakes, rivers lined with forest and dry grassland',
    caption: 'The era 1 island in the 3D viewer: year 1, day 10, 1,582 creatures',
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
      role: 'Three times a day: load the checkpoint, simulate up to now, draw the day’s picture',
    },
    {
      name: 'World-data branch',
      role: 'The whole world as plain files: checkpoint, chronicle, statistics and run log',
    },
    {
      name: 'GitHub Pages',
      role: 'The 3D island and a day-by-day timeline with a timelapse',
    },
  ],
  points: [
    'The world clock is tied to real time, one world year per real day, and missed days are made up on the next run.',
    'Every birth copies the parents’ genes with occasional errors. Populations that drift far from their founders become new kinds, and isolated groups split off.',
    'Creatures learn in life, from foraging and hunting skill to where water was found, and pass some of it to their young.',
    'Nothing outside GitHub is used: no database, no API key and no AI service.',
  ],
};

export const ultronCapture = {
  room: '#b79bff',
  icon: '/icons/ultron-capture.webp',
  pipeline: [
    {
      name: 'Capture',
      role: 'Paste, type or share from any app. The original text is saved first',
    },
    {
      name: 'Organise',
      role: 'On-device analysis files it, titles it, tags it and pulls out tasks and deadlines',
    },
    { name: 'Connect', role: 'Related entries are linked into a knowledge graph you can explore' },
    { name: 'Ask', role: 'An assistant answers only from what you captured, citing each entry' },
  ],
  points: [
    'Local first: everything lives in an on-device SQLite database and works fully offline.',
    'AI is optional. Gemini, Claude, OpenAI, a local model or your own relay can refine the on-device result, and a rewrite is accepted only if no numbers, links or addresses are lost.',
    'Search by keyword and by meaning: “my laptop graphics card” finds “RTX 2050”.',
    'Exports to JSON, CSV and a Markdown archive with one file per entry, ready for Obsidian. API keys are encrypted with the Android Keystore and never exported.',
  ],
};
