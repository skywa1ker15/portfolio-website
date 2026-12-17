import { useEffect, useRef } from 'react';
import { type GlyphDots, glyphDots } from '../motion/dots';
import { clamp, easeOut, gradientAt, lerp, seeded, span, spring } from '../motion/ease';

interface Dot {
  /** Home, relative to the hero. */
  x: number;
  y: number;
  r: number;
  /** Where it starts, and how it leaves. */
  sx: number;
  sy: number;
  dx: number;
  dy: number;
  delay: number;
  bend: number;
  hue: number;
  /** Displacement from home and its speed, driven by the pointer. */
  ox: number;
  oy: number;
  vx: number;
  vy: number;
}

const INTRO = 1.9;

/** A soft round falloff of one colour, drawn once and reused. */
function glowSprite(colour: string): HTMLCanvasElement {
  const sprite = document.createElement('canvas');
  sprite.width = 64;
  sprite.height = 64;
  const g = sprite.getContext('2d');
  if (g) {
    const light = g.createRadialGradient(32, 32, 4, 32, 32, 32);
    light.addColorStop(0, colour);
    light.addColorStop(0.4, colour.replace(')', ' / 0.3)'));
    light.addColorStop(1, colour.replace(')', ' / 0)'));
    g.fillStyle = light;
    g.fillRect(0, 0, 64, 64);
  }
  return sprite;
}
const glowSprites = (shades: number) =>
  Array.from({ length: shades }, (_, i) => glowSprite(gradientAt(i / (shades - 1))));

/**
 * The name, dot by dot. The heading is set in a dot-matrix face; this finds
 * those dots and draws each as its own particle: they fly in from the dust,
 * part around the pointer, ride the click pulse and drift off on scroll.
 * The real heading stays in the page for readers and search, and is simply
 * shown as type when this cannot run or motion is reduced.
 */
export function DotName() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const hero = canvas?.closest<HTMLElement>('.hero');
    const heading = hero?.querySelector<HTMLElement>('.hero__name');
    const ctx = canvas?.getContext('2d');
    if (!canvas || !hero || !heading || !ctx) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let dots: Dot[] = [];
    let raf = 0;
    let visible = true;
    let cancelled = false;
    let start = -1;
    let last = 0;
    let dpr = 1;
    let left = 0;
    const pointer = { x: -9999, y: -9999, at: -9 };
    const pulse = { x: 0, y: 0, at: -9 };
    const cache = new Map<string, GlyphDots>();
    const glows = [...glowSprites(16), glowSprite('rgb(11 10 20)')];

    /** Reads the letters' positions from the live heading, so any layout works. */
    function measure() {
      if (!canvas || !hero || !heading || !ctx) return;
      const random = seeded(815);
      const box = hero.getBoundingClientRect();
      const width = document.documentElement.clientWidth;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      left = box.left;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(box.height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${box.height}px`;
      canvas.style.left = `${-left}px`;

      const previous = dots;
      dots = [];
      const reach = Math.max(width, box.height);
      for (const line of heading.querySelectorAll<HTMLElement>('.hero__line')) {
        const node = line.firstChild;
        const mask = line.parentElement;
        if (!node || !mask) continue;
        const style = getComputedStyle(line);
        const size = Number.parseFloat(style.fontSize);
        ctx.font = `${style.fontWeight} ${size}px ${style.fontFamily}`;
        const m = ctx.measureText('R');
        // The mask does not move while the line rises inside it.
        const top =
          mask.getBoundingClientRect().top + Number.parseFloat(getComputedStyle(mask).paddingTop);
        const high = line.offsetHeight;
        const baseline =
          top -
          box.top +
          (high - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 +
          m.fontBoundingBoxAscent;
        const text = (node.textContent ?? '').toUpperCase();
        const range = document.createRange();
        for (let i = 0; i < text.length; i++) {
          const char = text[i] as string;
          let glyph = cache.get(char);
          if (!glyph) {
            glyph = glyphDots(char, style.fontFamily, style.fontWeight);
            cache.set(char, glyph);
          }
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const cx = range.getBoundingClientRect().left;
          for (const d of glyph.dots) {
            const x = cx + d.x * size;
            const y = baseline + d.y * size;
            const angle = random() * Math.PI * 2;
            const far = reach * (0.28 + random() * 0.42);
            const k = x / width;
            dots.push({
              x,
              y,
              r: glyph.radius * size,
              sx: width / 2 + Math.cos(angle) * far,
              sy: box.height * 0.42 + Math.sin(angle) * far * 0.62,
              dx: (random() - 0.5) * 2,
              dy: random() - 0.75,
              delay: k * 0.4 + random() * 0.38,
              bend: (random() - 0.5) * 160,
              hue: k,
              ox: 0,
              oy: 0,
              vx: 0,
              vy: 0,
            });
          }
        }
      }
      if (previous.length === dots.length) {
        dots.forEach((d, i) => {
          const p = previous[i] as Dot;
          d.ox = p.ox;
          d.oy = p.oy;
        });
      }
    }

    function draw(now: number) {
      raf = 0;
      if (!ctx || !canvas || !hero) return;
      const t = now / 1000;
      const dt = Math.min(t - last, 0.034);
      last = t;
      const age = start < 0 ? INTRO : t - start;
      const high = canvas.height / dpr;
      const gone = span(window.scrollY, high * 0.12, high * 0.82);
      const leave = gone * gone;
      const reach = Math.max(70, (dots[0]?.r ?? 8) * 11);
      const sensing = t - pointer.at < 2.5;
      const ring = (t - pulse.at) * 900;
      const ringOn = t - pulse.at < 1.4;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width / dpr, high);
      if (gone < 1) {
        const sway = Math.sin(t * 0.22) * 0.18;
        const shade = glows[glows.length - 1];
        for (const d of dots) {
          const s = age >= INTRO ? 1 : spring(age - d.delay, 7.5, 0.82);
          let x = lerp(d.sx, d.x, s) + Math.sin(Math.min(s, 1) * Math.PI) * d.bend;
          let y = lerp(d.sy, d.y, s) + Math.sin(Math.min(s, 1) * Math.PI) * d.bend * 0.6;
          x += d.dx * leave * 420;
          y += d.dy * leave * 520;

          // Pointer and pulse push; a spring brings each dot home.
          let fx = -170 * d.ox - 15 * d.vx;
          let fy = -170 * d.oy - 15 * d.vy;
          const ax = x + d.ox - pointer.x;
          const ay = y + d.oy - pointer.y;
          const near = Math.hypot(ax, ay) || 1;
          const heat = sensing ? clamp(1 - near / reach) : 0;
          if (heat > 0) {
            const push = heat * heat * 11000;
            fx += (ax / near) * push;
            fy += (ay / near) * push;
          }
          if (ringOn) {
            const bx = x - pulse.x;
            const by = y - pulse.y;
            const far = Math.hypot(bx, by) || 1;
            const hit = Math.exp(-(((far - ring) / 60) ** 2)) * (1 - (t - pulse.at) / 1.4) * 16000;
            fx += (bx / far) * hit;
            fy += (by / far) * hit;
          }
          d.vx += fx * dt;
          d.vy += fy * dt;
          d.ox += d.vx * dt;
          d.oy += d.vy * dt;
          x += d.ox;
          y += d.oy;

          const lit = clamp(
            Math.max(heat * 1.1, (Math.abs(d.vx) + Math.abs(d.vy)) / 1400),
            0,
            0.85,
          );
          const r = d.r * lerp(0.35, 1, clamp(s)) * (1 - leave * 0.55);
          const alpha = easeOut(clamp(s * 2.2)) * (1 - gone ** 1.4);
          ctx.fillStyle = gradientAt(d.hue + sway, lit);
          // A pool of shadow first, so the name stands clear of the dust behind it
          if (shade) {
            const g = r * 3;
            ctx.globalAlpha = alpha * 0.5 * clamp(s);
            ctx.globalCompositeOperation = 'destination-over';
            ctx.drawImage(shade, x - g, y - g, g * 2, g * 2);
            ctx.globalCompositeOperation = 'source-over';
          }
          const glow = glows[Math.round(clamp(d.hue + sway) * (glows.length - 2))];
          if (glow) {
            const g = r * (3.4 + lit * 1.6);
            ctx.globalAlpha = alpha * (0.2 + lit * 0.3);
            ctx.drawImage(glow, x - g, y - g, g * 2, g * 2);
          }
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      if (visible && !document.hidden) raf = requestAnimationFrame(draw);
    }

    const wake = () => {
      if (!raf && visible && !document.hidden && dots.length) {
        last = performance.now() / 1000;
        raf = requestAnimationFrame(draw);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = e.clientX;
      pointer.y = e.clientY - hero.getBoundingClientRect().top;
      pointer.at = performance.now() / 1000;
    };
    const onDown = (e: PointerEvent) => {
      if ((e.target as Element | null)?.closest('a, button, input, label, summary')) return;
      pulse.x = e.clientX;
      pulse.y = e.clientY - hero.getBoundingClientRect().top;
      pulse.at = performance.now() / 1000;
    };
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true;
      wake();
    });
    const resize = new ResizeObserver(() => {
      if (dots.length) measure();
    });

    const line = heading.querySelector<HTMLElement>('.hero__line');
    const style = line && getComputedStyle(line);
    const face = style ? `${style.fontWeight} 40px ${style.fontFamily}` : '900 40px sans-serif';
    Promise.all([document.fonts.load(face), document.fonts.load(face.replace(/^\d+/, '300'))]).then(
      () => {
        if (cancelled) return;
        measure();
        // Nothing found means the dot face did not load: leave the type alone.
        if (dots.length < 80) return;
        // Assemble only if the reader has not already seen the name settle.
        if (performance.now() < 1500 && window.scrollY < 40) start = performance.now() / 1000;
        heading.dataset.dots = 'live';
        last = performance.now() / 1000;
        raf = requestAnimationFrame(draw);
        watch.observe(hero);
        resize.observe(hero);
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerdown', onDown, { passive: true });
        document.addEventListener('visibilitychange', wake);
      },
    );

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      watch.disconnect();
      resize.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      document.removeEventListener('visibilitychange', wake);
      delete heading.dataset.dots;
    };
  }, []);

  return (
    <div className="dot-name" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
