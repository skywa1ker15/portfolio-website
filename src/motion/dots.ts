/**
 * Finds the dots a dot-matrix font is made of, by drawing each letter once and
 * measuring its separate islands of ink. Positions are in em, from the letter's
 * origin on the baseline.
 */
export interface GlyphDots {
  dots: { x: number; y: number }[];
  /** Dot radius in em at the weight the page uses. */
  radius: number;
}

const SIZE = 200;
const PAD = 40;

export function glyphDots(char: string, family: string, weight: string): GlyphDots {
  const canvas = document.createElement('canvas');
  canvas.width = SIZE + PAD * 2;
  canvas.height = SIZE + PAD * 2;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return { dots: [], radius: 0 };
  const w = canvas.width;
  const h = canvas.height;
  const base = SIZE + PAD * 0.5;

  const ink = (fontWeight: string) => {
    ctx.clearRect(0, 0, w, h);
    ctx.font = `${fontWeight} ${SIZE}px ${family}`;
    ctx.fillStyle = '#fff';
    ctx.fillText(char, PAD, base);
    return ctx.getImageData(0, 0, w, h).data;
  };

  // A light weight keeps neighbouring dots apart, so each is its own island.
  const light = ink('300');
  const seen = new Uint8Array(w * h);
  const dots: GlyphDots['dots'] = [];
  for (let start = 0; start < w * h; start++) {
    if (seen[start] || (light[start * 4 + 3] as number) < 110) continue;
    const stack = [start];
    seen[start] = 1;
    let sx = 0;
    let sy = 0;
    let n = 0;
    while (stack.length) {
      const p = stack.pop() as number;
      const x = p % w;
      const y = (p - x) / w;
      sx += x;
      sy += y;
      n++;
      for (const q of [p - 1, p + 1, p - w, p + w]) {
        if (q < 0 || q >= w * h || seen[q] || (light[q * 4 + 3] as number) < 110) continue;
        seen[q] = 1;
        stack.push(q);
      }
    }
    if (n > 6) dots.push({ x: (sx / n + 0.5 - PAD) / SIZE, y: (sy / n + 0.5 - base) / SIZE });
  }

  // The real weight says how big the dots are. Canvas draws them square (it cannot
  // set the font's roundness), so the side of each square is the dot's diameter.
  const full = ink(weight);
  let area = 0;
  for (let i = 3; i < full.length; i += 4) area += (full[i] as number) / 255;
  return { dots, radius: dots.length ? Math.sqrt(area / dots.length) / 2 / SIZE : 0 };
}
