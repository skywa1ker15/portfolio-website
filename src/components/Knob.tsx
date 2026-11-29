/** The circular arrow knob on buttons. On hover the arrow rolls out and a fresh one rolls in. */
export function Knob() {
  const arrow = (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" />
    </svg>
  );
  return (
    <span className="knob" aria-hidden="true">
      <span className="knob__track">
        {arrow}
        {arrow}
      </span>
    </span>
  );
}
