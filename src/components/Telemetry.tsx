import { useEffect, useState } from 'react';
import type { FieldStats } from '../field/createField';

const HISTORY = 36;

/**
 * Live readouts from the hero simulation. Every number is measured on the
 * visitor's own machine; nothing here is decorative or invented. Hidden
 * until the simulation reports, so without WebGL it simply never appears.
 */
export function Telemetry() {
  const [stats, setStats] = useState<FieldStats | null>(null);
  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    const onStats = (e: Event) => {
      const s = (e as CustomEvent<FieldStats>).detail;
      setStats(s);
      setHistory((h) => [...h.slice(-(HISTORY - 1)), s.frameMs]);
    };
    window.addEventListener('field:stats', onStats);
    return () => window.removeEventListener('field:stats', onStats);
  }, []);

  if (!stats) return null;
  const max = Math.max(34, ...history);
  const line = history
    .map((v, i) => `${((i / (HISTORY - 1)) * 100).toFixed(1)},${(30 - (v / max) * 28).toFixed(1)}`)
    .join(' ');

  return (
    <aside className="telemetry" aria-label="Live readings from the simulation in the background">
      <div className="telemetry__panel lit-border">
        <p className="telemetry__label">Particles</p>
        <p className="telemetry__value">{stats.particles.toLocaleString('en-ZA')}</p>
        <p className="telemetry__sub">{stats.phase}</p>
      </div>
      <div className="telemetry__panel lit-border">
        <p className="telemetry__label">Frame time</p>
        <p className="telemetry__value">
          {stats.frameMs.toFixed(1)}
          <span>ms</span>
        </p>
        <svg
          className="telemetry__spark"
          viewBox="0 0 100 32"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polyline points={line} />
        </svg>
      </div>
      <div className="telemetry__panel telemetry__panel--wide lit-border">
        <p className="telemetry__label">Probe</p>
        <p className="telemetry__value telemetry__value--small">
          {stats.probe ? `x ${stats.probe[0].toFixed(2)}  y ${stats.probe[1].toFixed(2)}` : 'idle'}
        </p>
      </div>
    </aside>
  );
}
