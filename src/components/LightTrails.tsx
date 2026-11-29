/**
 * Sodium light trails sweeping around the organism: glowing SVG curves whose
 * dashes travel along their paths. Pure vector and CSS, so they cost almost
 * nothing; still lines with reduced motion.
 */
export function LightTrails() {
  return (
    <svg
      className="trails"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="trail-a" x1="0" x2="1">
          <stop offset="0" stopColor="#ff7f24" stopOpacity="0" />
          <stop offset="0.5" stopColor="#ffb070" />
          <stop offset="1" stopColor="#ff7f24" stopOpacity="0" />
        </linearGradient>
        <filter id="trail-glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#trail-glow)" fill="none" stroke="url(#trail-a)" strokeLinecap="round">
        <path
          className="trails__path trails__path--1"
          pathLength="100"
          d="M80,620 C300,700 520,180 820,240 S1150,520 1160,330"
        />
        <path
          className="trails__path trails__path--2"
          pathLength="100"
          d="M140,240 C360,90 700,140 860,420 S1060,700 1180,610"
        />
        <path
          className="trails__path trails__path--3"
          pathLength="100"
          d="M40,420 C260,360 420,520 640,480 S980,180 1190,160"
        />
      </g>
    </svg>
  );
}
