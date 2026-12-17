import { clamp, easeInOut, easeOut, gradientAt, lerp, span, spring } from './ease';

/**
 * Ultron Capture in one loop. A single card is the hero throughout: typed into,
 * organised, folded into a graph node, then opened again by a search that shares
 * none of its words. The note is an example; the search phrase is the one the
 * project's own notes use.
 */
export const DURATION = 15;
/** The moment each pipeline step begins. */
export const STEPS = [0, 3, 6, 9] as const;
export const stepAt = (t: number) => (t < STEPS[1] ? 0 : t < STEPS[2] ? 1 : t < STEPS[3] ? 2 : 3);

const DISPLAY = '"Bricolage Grotesque Variable", sans-serif';
const BODY = '"Geist Variable", sans-serif';
export const FONTS = [`600 24px ${DISPLAY}`, `400 18px ${BODY}`, `500 18px ${BODY}`];

const BONE = '#efecf7';
const ASH = '#a09cb5';
const CARD = '#1b1930';
/** Shares no word with the search, or the claim in the last card would be false. */
export const NOTE = ['It came with an RTX 2050.', 'Update the driver by Friday.'] as const;
export const QUERY = 'my laptop graphics card';

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  r: number;
}
const mix = (a: Box, b: Box, k: number): Box => ({
  x: lerp(a.x, b.x, k),
  y: lerp(a.y, b.y, k),
  w: lerp(a.w, b.w, k),
  h: lerp(a.h, b.h, k),
  r: lerp(a.r, b.r, k),
});

/** Other entries in the example vault: position across the box, name, and whether it relates. */
const nodes = [
  { x: 0.12, y: 0.5, name: 'Course notes', linked: false },
  { x: 0.26, y: 0.83, name: 'Driver log', linked: true },
  { x: 0.3, y: 0.33, name: 'Godot export', linked: true },
  { x: 0.71, y: 0.34, name: 'Warranty', linked: true },
  { x: 0.75, y: 0.84, name: 'Blender render', linked: true },
  { x: 0.88, y: 0.56, name: 'Budget', linked: false },
] as const;
const others = [
  [0, 1],
  [0, 2],
  [3, 5],
  [4, 5],
] as const;

export function drawCapture(ctx: CanvasRenderingContext2D, t: number, w: number, h: number) {
  const s = clamp(w / 860, 0.62, 1.25);
  const font = (weight: number, px: number, family = BODY) => `${weight} ${px * s}px ${family}`;
  const write = (
    text: string,
    x: number,
    y: number,
    f: string,
    colour: string,
    align: CanvasTextAlign = 'left',
  ) => {
    ctx.font = f;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(text, x, y);
  };
  const width = (text: string, f: string) => {
    ctx.font = f;
    return ctx.measureText(text).width;
  };
  const round = (b: Box) => {
    ctx.beginPath();
    ctx.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, Math.min(b.r, b.w / 2, b.h / 2));
  };
  const fade = (a: number, paint: () => void) => {
    if (a <= 0.003) return;
    const before = ctx.globalAlpha;
    ctx.globalAlpha = before * clamp(a);
    paint();
    ctx.globalAlpha = before;
  };

  const cx = w / 2;
  const cardW = Math.min(500 * s, w - 40);
  const pad = 26 * s;

  // The one card, and the shapes it passes through
  const typing: Box = { x: cx, y: h * 0.5, w: cardW, h: 136 * s, r: 22 * s };
  const filed: Box = { x: cx, y: h * 0.5, w: cardW, h: 232 * s, r: 22 * s };
  const node: Box = { x: cx, y: h * 0.57, w: 46 * s, h: 46 * s, r: 23 * s };
  const answer: Box = { x: cx, y: h * 0.58, w: cardW, h: 148 * s, r: 22 * s };

  const toFiled = spring(t - 3.5, 8, 0.86);
  const toNode = easeInOut(span(t, 6, 6.8));
  const toAnswer = spring(t - 11.1, 8.5, 0.84);
  const toStart = easeInOut(span(t, 14.1, 14.9));
  const card = mix(
    mix(mix(mix(typing, filed, toFiled), node, toNode), answer, toAnswer),
    typing,
    toStart,
  );

  // --- the vault: entries appear, the new one is linked in
  const vault = span(t, 6.1, 6.9) * (1 - span(t, 14, 14.5));
  const hush = 1 - 0.88 * easeOut(span(t, 10.7, 11.3));
  fade(vault * hush, () => {
    const at = (i: number) => {
      const n = nodes[i] as (typeof nodes)[number];
      const k = spring(t - 6.15 - i * 0.07, 11, 0.7);
      return {
        x: lerp(cx, n.x * w, k) + Math.sin(t * 0.7 + i * 2) * 4 * s,
        y: lerp(node.y, n.y * h, k) + Math.cos(t * 0.6 + i) * 4 * s,
        k,
      };
    };
    ctx.lineCap = 'round';
    for (const [a, b] of others) {
      const p = at(a);
      const q = at(b);
      ctx.strokeStyle = 'rgb(160 156 181 / 0.28)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    let order = 0;
    nodes.forEach((n, i) => {
      const p = at(i);
      const begin = 7.1 + order * 0.28;
      if (n.linked) {
        order++;
        // The line is drawn by the pulse that travels along it
        const k = easeInOut(span(t, begin, begin + 0.6));
        if (k > 0) {
          const ex = lerp(cx, p.x, k);
          const ey = lerp(node.y, p.y, k);
          const line = ctx.createLinearGradient(cx, node.y, p.x, p.y);
          line.addColorStop(0, gradientAt(0.5));
          line.addColorStop(1, gradientAt(n.x));
          ctx.strokeStyle = line;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx, node.y);
          ctx.lineTo(ex, ey);
          ctx.stroke();
          if (k < 1) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(ex, ey, 4 * s, 0, 6.2832);
            ctx.fill();
          }
        }
        const ring = span(t, begin + 0.55, begin + 1.25);
        if (ring > 0 && ring < 1) {
          ctx.strokeStyle = gradientAt(n.x);
          ctx.lineWidth = 2 * (1 - ring);
          ctx.beginPath();
          ctx.arc(p.x, p.y, (9 + 24 * easeOut(ring)) * s, 0, 6.2832);
          ctx.stroke();
        }
      }
      const on = n.linked ? easeOut(span(t, begin + 0.5, begin + 0.8)) : 0;
      ctx.fillStyle = on > 0 ? gradientAt(n.x, 0.15) : '#6d6987';
      ctx.beginPath();
      ctx.arc(p.x, p.y, (8 + on * 2) * s * clamp(p.k, 0, 1.2), 0, 6.2832);
      ctx.fill();
      write(
        n.name,
        p.x,
        p.y + (n.y < 0.45 ? -20 : 32) * s,
        font(400, 15),
        on > 0.5 ? BONE : ASH,
        'center',
      );
    });
  });

  // --- the search that finds it
  const open = spring(t - 9, 9, 0.88) * (1 - easeInOut(span(t, 14, 14.5)));
  const bar: Box = {
    x: cx,
    y: 56 * s,
    w: lerp(54 * s, cardW, open),
    h: 54 * s,
    r: 27 * s,
  };
  const beam = span(t, 10.75, 11.15);
  if (beam > 0 && t < 11.7) {
    fade(1 - span(t, 11.3, 11.7), () => {
      const top = bar.y + bar.h / 2;
      const ray = ctx.createLinearGradient(0, top, 0, card.y);
      ray.addColorStop(0, gradientAt(0.2));
      ray.addColorStop(1, gradientAt(0.6));
      ctx.strokeStyle = ray;
      ctx.lineWidth = 3 * s;
      ctx.beginPath();
      ctx.moveTo(cx, top);
      ctx.lineTo(cx, lerp(top, card.y, easeInOut(beam)));
      ctx.stroke();
    });
  }
  fade(span(open, 0.02, 0.25), () => {
    round(bar);
    ctx.fillStyle = '#efecf7';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const lx = bar.x - bar.w / 2 + 27 * s;
    ctx.strokeStyle = '#0b0a14';
    ctx.lineWidth = 2.4 * s;
    ctx.beginPath();
    ctx.arc(lx - 1.5 * s, bar.y - 1.5 * s, 6.5 * s, 0, 6.2832);
    ctx.moveTo(lx + 3.5 * s, bar.y + 3.5 * s);
    ctx.lineTo(lx + 8.5 * s, bar.y + 8.5 * s);
    ctx.stroke();
    const typed = QUERY.slice(0, Math.floor(span(t, 9.45, 10.6) * QUERY.length));
    const f = font(500, 19);
    write(typed, lx + 24 * s, bar.y + 6.5 * s, f, '#0b0a14');
    if (t < 11 && (t < 10.6 || t % 0.8 < 0.5)) {
      ctx.fillStyle = '#ff5fa8';
      ctx.fillRect(lx + 26 * s + width(typed, f), bar.y - 11 * s, 2 * s, 22 * s);
    }
    ctx.restore();
  });

  // --- the card itself
  const small = span(card.w, 190 * s, 54 * s);
  ctx.save();
  ctx.shadowColor = `rgb(124 108 255 / ${lerp(0.22, 0.7, small)})`;
  ctx.shadowBlur = 44 * s;
  round(card);
  ctx.fillStyle = CARD;
  ctx.fill();
  ctx.restore();
  const edge = ctx.createLinearGradient(card.x - card.w / 2, 0, card.x + card.w / 2, 0);
  for (const k of [0, 0.5, 1]) edge.addColorStop(k, gradientAt(k));
  if (small > 0) {
    fade(small, () => {
      round(card);
      ctx.fillStyle = edge;
      ctx.fill();
    });
  }
  ctx.strokeStyle = edge;
  ctx.lineWidth = 1.4;
  round(card);
  ctx.globalAlpha = 0.75;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.save();
  round(card);
  ctx.clip();
  const x = cx - cardW / 2 + pad;
  const noteFont = font(400, 20);

  // Captured: the words exactly as typed. They stay put while the card grows round them.
  // In the last moments the card empties and becomes the first frame again.
  const reset = t > 14.5;
  const inCard = reset ? span(t, 14.6, 14.95) : 1 - span(t, 5.95, 6.2);
  const lift = reset ? 0 : easeInOut(span(t, 3.55, 4.15));
  const firstLine = lerp(typing.y - 12 * s, filed.y - filed.h / 2 + 92 * s, lift);
  const lineY = [firstLine, firstLine + 31 * s] as const;
  const count = reset ? 0 : Math.floor(span(t, 0.45, 2.55) * (NOTE[0].length + NOTE[1].length));
  const shown = [
    NOTE[0].slice(0, count),
    NOTE[1].slice(0, Math.max(0, count - NOTE[0].length)),
  ] as const;
  fade(count === 0 ? inCard : 0, () =>
    write('Paste, type or share anything', x + 9 * s, typing.y - 12 * s, noteFont, '#6d6987'),
  );
  fade(inCard, () => {
    // Organised: the phrases that matter light up where they stand...
    const marks = [
      { line: 0, text: 'RTX 2050', at: 3.1 },
      { line: 1, text: 'Update the driver', at: 3.25 },
      { line: 1, text: 'Friday', at: 3.4 },
    ] as const;
    for (const m of marks) {
      const k = easeOut(span(t, m.at, m.at + 0.3));
      if (k <= 0 || reset) continue;
      const before = NOTE[m.line].slice(0, NOTE[m.line].indexOf(m.text));
      const y = lineY[m.line];
      ctx.fillStyle = 'rgb(255 95 168 / 0.34)';
      ctx.beginPath();
      ctx.roundRect(
        x + width(before, noteFont) - 2 * s,
        y - 19 * s,
        (width(m.text, noteFont) + 4 * s) * k,
        27 * s,
        6 * s,
      );
      ctx.fill();
    }
    write(shown[0], x, lineY[0], noteFont, BONE);
    write(shown[1], x, lineY[1], noteFont, BONE);
    if (t < 2.9 || reset) {
      const second = count > NOTE[0].length;
      const text = second ? shown[1] : shown[0];
      if (t < 2.55 || reset || t % 0.8 < 0.5) {
        ctx.fillStyle = '#ff5fa8';
        ctx.fillRect(
          x + width(text, noteFont) + 3 * s,
          lineY[second ? 1 : 0] - 17 * s,
          2 * s,
          23 * s,
        );
      }
    }
    if (reset) return;
    // ...then a title and labels are drawn out of them
    const title = spring(t - 3.8, 9, 0.85);
    fade(title, () =>
      write(
        'RTX 2050 setup',
        x,
        filed.y - filed.h / 2 + 50 * s + (1 - title) * 16 * s,
        font(600, 29, DISPLAY),
        BONE,
      ),
    );
    let chipX = x;
    const chipY = filed.y + filed.h / 2 - 40 * s;
    const chipFont = font(500, 15);
    ['Hardware', 'Task: update driver', 'Due Friday'].forEach((label, i) => {
      const k = spring(t - 4.1 - i * 0.14, 10, 0.72);
      const cw = width(label, chipFont) + 26 * s;
      fade(clamp(k * 1.6), () => {
        const y = chipY - (1 - k) * 46 * s;
        ctx.strokeStyle = gradientAt(i / 2);
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(chipX, y - 16 * s, cw, 32 * s, 16 * s);
        ctx.stroke();
        write(label, chipX + 13 * s, y + 5.5 * s, chipFont, gradientAt(i / 2));
      });
      chipX += cw + 9 * s;
    });
  });

  // Asked: the same card opens again, with the words the search never used
  const result = easeOut(span(t, 11.6, 11.95)) * (1 - span(t, 13.95, 14.2));
  fade(result, () => {
    const top = answer.y - answer.h / 2;
    write('RTX 2050 setup', x, top + 46 * s, font(600, 27, DISPLAY), BONE);
    const lead = 'It came with an ';
    const lw = width(lead, noteFont);
    const hit = width('RTX 2050', noteFont);
    const k = easeOut(span(t, 12.05, 12.4));
    ctx.fillStyle = 'rgb(255 95 168 / 0.4)';
    ctx.beginPath();
    ctx.roundRect(x + lw - 2 * s, top + 62 * s, (hit + 4 * s) * k, 27 * s, 6 * s);
    ctx.fill();
    write(NOTE[0], x, top + 81 * s, noteFont, BONE);
    write('Found by meaning, not by matching words', x, top + 120 * s, font(400, 15), ASH);
  });
  ctx.restore();
}
