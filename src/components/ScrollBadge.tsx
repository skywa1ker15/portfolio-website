/** A slowly turning ring of text around an arrow: a cue that the page continues. */
export function ScrollBadge() {
  return (
    <a className="scroll-badge" href="#practice">
      <span className="visually-hidden">Scroll to the about section</span>
      <svg className="scroll-badge__ring" viewBox="0 0 100 100" aria-hidden="true">
        <defs>
          <path id="badge-circle" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
        </defs>
        <text textLength="236">
          <textPath href="#badge-circle">
            Scroll to explore · build · measure · test · ship ·
          </textPath>
        </text>
      </svg>
      <svg className="scroll-badge__arrow" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 3v9M4.5 8.5 8 12l3.5-3.5" />
      </svg>
    </a>
  );
}
