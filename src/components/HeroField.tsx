import { useEffect, useRef, useState } from 'react';

type FieldState = 'waiting' | 'live' | 'still' | 'off';

function webglAvailable(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/**
 * The hero organism. Three.js loads only after the page has painted and the
 * browser is idle, so it never delays the name or the introduction. Without
 * WebGL the CSS lamp light stays as the fallback.
 */
export function HeroField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<FieldState>('waiting');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !webglAvailable()) {
      setState('off');
      return;
    }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cancelled = false;
    let destroy: (() => void) | undefined;

    const load = () =>
      import('../field/createField')
        .then(({ createField }) => {
          if (cancelled) return;
          const handle = createField(canvas, {
            reducedMotion,
            onFail: () => setState('off'),
            onStats: (stats) =>
              window.dispatchEvent(new CustomEvent('field:stats', { detail: stats })),
          });
          destroy = handle.destroy;
          setState((s) => (s === 'off' ? s : reducedMotion ? 'still' : 'live'));
        })
        .catch(() => setState('off'));

    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 1500 })
      : window.setTimeout(load, 400);

    return () => {
      cancelled = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      destroy?.();
    };
  }, []);

  return (
    <div className="field" data-state={state} aria-hidden="true">
      <canvas ref={canvasRef} className="field__canvas" />
    </div>
  );
}
