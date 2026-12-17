import { describe, expect, it } from 'vitest';
import { DURATION, NOTE, QUERY, STEPS, stepAt } from '../src/motion/captureScene';
import { gradientAt, spring } from '../src/motion/ease';

const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];

describe('motion graphics', () => {
  it('searches with none of the note’s own words, as the scene claims', () => {
    const note = new Set(words(NOTE.join(' ')));
    expect(words(QUERY).filter((w) => note.has(w))).toEqual([]);
  });

  it('steps through the pipeline in order', () => {
    expect([0, ...STEPS.slice(1), DURATION - 0.01].map(stepAt)).toEqual([0, 1, 2, 3, 3]);
  });

  it('starts springs at rest and settles them on target', () => {
    expect(spring(0, 8, 0.8)).toBe(0);
    expect(spring(4, 8, 0.8)).toBeCloseTo(1, 4);
  });

  it('runs the gradient between its end colours', () => {
    expect(gradientAt(0)).toBe('rgb(179 168 255)');
    expect(gradientAt(1)).toBe('rgb(255 201 138)');
  });
});
