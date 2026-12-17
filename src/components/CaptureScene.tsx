import { useCallback, useRef, useState } from 'react';
import { DURATION, drawCapture, FONTS, stepAt } from '../motion/captureScene';
import { useScene } from '../motion/useScene';

/**
 * Shows what Ultron Capture does, start to finish. `onStep` reports which
 * pipeline step is playing, so the written steps below can light up with it.
 */
export function CaptureScene({ icon, onStep }: { icon: string; onStep: (step: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);
  const step = useRef(-1);
  const onTime = useCallback(
    (t: number) => {
      const now = stepAt(t);
      if (now === step.current) return;
      step.current = now;
      onStep(now);
    },
    [onStep],
  );
  useScene(ref, { draw: drawCapture, duration: DURATION, still: 13, fonts: FONTS, paused, onTime });

  return (
    <figure className="scene lit-border" data-spot>
      <figcaption className="scene__bar">
        <img className="scene__icon" src={icon} alt="" width={96} height={96} />
        <span>One example note, start to finish</span>
        <button
          type="button"
          className="scene__toggle"
          aria-label={paused ? 'Play the animation' : 'Pause the animation'}
          onClick={() => setPaused((p) => !p)}
        >
          <svg viewBox="0 0 16 16" aria-hidden="true">
            {paused ? <path d="M5 3l8 5-8 5z" /> : <path d="M4 3h3v10H4zM9 3h3v10H9z" />}
          </svg>
        </button>
      </figcaption>
      <div aria-hidden="true">
        <canvas ref={ref} className="scene__canvas" />
      </div>
    </figure>
  );
}
