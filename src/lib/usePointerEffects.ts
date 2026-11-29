import { useEffect } from 'react';

/**
 * One pointer listener drives every hover effect on the page, by writing CSS
 * custom properties that the stylesheets read:
 *
 * - [data-spot]     --mx, --my: pointer position inside the element (px), for
 *                   spotlight borders and the lit name.
 * - [data-tilt]     --rx, --ry: a few degrees of tilt toward the pointer.
 * - [data-magnetic] --tx, --ty: the element leans toward the pointer.
 *
 * Mouse only, and nothing runs when the reader prefers reduced motion.
 */
export function usePointerEffects() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let magnet: HTMLElement | null = null;
    let tilt: HTMLElement | null = null;

    const release = (el: HTMLElement | null, ...props: string[]) => {
      if (!el) return;
      for (const p of props) el.style.removeProperty(p);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element | null;

      const spot = target?.closest<HTMLElement>('[data-spot]');
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
      }

      const t = target?.closest<HTMLElement>('[data-tilt]') ?? null;
      if (t !== tilt) {
        release(tilt, '--rx', '--ry');
        tilt = t;
      }
      if (t) {
        const r = t.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        t.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`);
        t.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`);
      }

      const m = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
      if (m !== magnet) {
        release(magnet, '--tx', '--ty');
        magnet = m;
      }
      if (m) {
        const r = m.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        m.style.setProperty('--tx', `${(x * 0.22).toFixed(1)}px`);
        m.style.setProperty('--ty', `${(y * 0.3).toFixed(1)}px`);
      }
    };

    const onLeave = () => {
      release(tilt, '--rx', '--ry');
      release(magnet, '--tx', '--ty');
      tilt = magnet = null;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);
}
