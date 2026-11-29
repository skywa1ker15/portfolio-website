/**
 * Small icons drawn as 5 x 5 dot matrices, the site's own visual language.
 * Each row is a string; '#' is a lit dot, '.' an unlit one.
 */
const glyphs = {
  build: ['.....', '.###.', '.#.#.', '#####', '#####'],
  measure: ['....#', '...##', '.#.##', '.####', '#####'],
  test: ['.....', '....#', '#..#.', '.##..', '.#...'],
  ship: ['..#..', '.###.', '#.#.#', '..#..', '..#..'],
} as const;

export type GlyphName = keyof typeof glyphs;

export function DotGlyph({ name }: { name: GlyphName }) {
  return (
    <svg className="dot-glyph" viewBox="0 0 50 50" aria-hidden="true">
      {glyphs[name].flatMap((row, y) =>
        [...row].map((cell, x) => (
          <circle
            // biome-ignore lint/suspicious/noArrayIndexKey: a fixed grid; position is the identity
            key={`${x}-${y}`}
            cx={x * 10 + 5}
            cy={y * 10 + 5}
            r={cell === '#' ? 3.4 : 1.2}
            className={cell === '#' ? 'dot-glyph__on' : 'dot-glyph__off'}
          />
        )),
      )}
    </svg>
  );
}
