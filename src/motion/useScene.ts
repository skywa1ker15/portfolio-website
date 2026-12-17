import { type RefObject, useEffect, useRef } from 'react';

export interface SceneOptions {
  /** Draws the exact moment `t` (seconds) into a `w` by `h` box of CSS pixels. */
  draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void;
  /** Loop length in seconds. */
  duration: number;
  /** The moment shown when the reader prefers reduced motion. */
  still: number;
  /** Fonts the scene writes with, as CSS font shorthands. */
  fonts: string[];
  paused: boolean;
  onTime?: (t: number) => void;
}

/**
 * Plays a canvas scene on one clock. It runs only while on screen, in a visible
 * tab and not paused, and redraws sharply at any size. Dispatching `scene:seek`
 * with a time draws that moment, which is how the browser tests inspect it.
 */
export function useScene(ref: RefObject<HTMLCanvasElement | null>, options: SceneOptions) {
  const latest = useRef(options);
  latest.current = options;
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let time = still ? latest.current.still : 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let held = still;
    let ready = false;

    const paint = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !ready) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(width * dpr);
      const h = Math.round(height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      latest.current.draw(ctx, time, width, height);
      latest.current.onTime?.(time);
    };
    const running = () => visible && !held && !latest.current.paused && !document.hidden;
    const frame = (now: number) => {
      raf = 0;
      time = (time + Math.min((now - last) / 1000, 0.05)) % latest.current.duration;
      last = now;
      paint();
      if (running()) raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || !running()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    kick.current = start;

    const watch = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        start();
      },
      { threshold: 0.25 },
    );
    const resize = new ResizeObserver(paint);
    const onSeek = (e: Event) => {
      held = true;
      time = (e as CustomEvent<number>).detail;
      paint();
    };
    Promise.all(latest.current.fonts.map((f) => document.fonts.load(f))).then(() => {
      ready = true;
      paint();
      watch.observe(canvas);
      resize.observe(canvas);
    });
    canvas.addEventListener('scene:seek', onSeek);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(raf);
      watch.disconnect();
      resize.disconnect();
      canvas.removeEventListener('scene:seek', onSeek);
      document.removeEventListener('visibilitychange', start);
    };
  }, [ref]);

  useEffect(() => {
    if (!options.paused) kick.current();
  }, [options.paused]);
}
