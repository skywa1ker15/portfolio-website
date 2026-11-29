import { useEffect, useRef } from 'react';

const INTERACTIVE = 'a, button, input, label, summary, [data-cursor]';

/**
 * A small ring that trails the mouse and opens up over anything interactive.
 * Mouse only: never shown for touch, pens or reduced motion, and the system
 * cursor is always kept, so nothing about pointing changes.
 */
export function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ring = ref.current;
    if (!ring) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || still) return;

    let x = -100;
    let y = -100;
    let tx = -100;
    let ty = -100;
    let raf = 0;
    const tick = () => {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      ring.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      ring.dataset.visible = 'true';
      const target = (e.target as Element | null)?.closest(INTERACTIVE);
      ring.dataset.hover = target ? 'true' : 'false';
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const onLeave = () => {
      ring.dataset.visible = 'false';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <div ref={ref} className="cursor-ring" aria-hidden="true" data-visible="false" />;
}
