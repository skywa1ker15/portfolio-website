/** Shared motion maths. Every scene is drawn from the time alone, so any moment can be replayed. */

export const clamp = (x: number, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** How far `t` is through the span from `a` to `b`, 0 to 1. */
export const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const easeOut = (k: number) => 1 - (1 - k) ** 3;
export const easeInOut = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

/** A spring from 0 to 1, released at t = 0. `w` is its speed, `z` its damping (below 1 overshoots). */
export function spring(t: number, w: number, z: number): number {
  if (t <= 0) return 0;
  const d = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(d * t) + ((z * w) / d) * Math.sin(d * t));
}

/** Seeded random numbers, so a scene looks the same on every visit. */
export function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Rgb = readonly [number, number, number];
/** The site gradient's text stops, for drawing on canvas. */
const stops: readonly Rgb[] = [
  [179, 168, 255],
  [255, 143, 193],
  [255, 201, 138],
];
/** A colour along the gradient, 0 to 1, lifted toward white by `lit`. */
export function gradientAt(k: number, lit = 0): string {
  const x = clamp(k) * (stops.length - 1);
  const i = Math.min(Math.floor(x), stops.length - 2);
  const a = stops[i] as Rgb;
  const b = stops[i + 1] as Rgb;
  const c = a.map((v, n) => Math.round(lerp(lerp(v, b[n] as number, x - i), 255, lit)));
  return `rgb(${c.join(' ')})`;
}
