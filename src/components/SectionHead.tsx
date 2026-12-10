import type { ReactNode } from 'react';

/** Section heading: its place in the page, then a title that rises out of a mask. */
export function SectionHead({
  index,
  label,
  id,
  children,
}: {
  index: string;
  label: string;
  id: string;
  children: ReactNode;
}) {
  return (
    <div className="section-head">
      <span className="ghost" aria-hidden="true">
        {label}
      </span>
      <p className="section-head__index data" aria-hidden="true">
        <span>{index}</span>
        <span className="section-head__rule" />
        <span>{label}</span>
      </p>
      <h2 id={id} className="display">
        <span className="mask">
          <span className="mask__inner">{children}</span>
        </span>
      </h2>
    </div>
  );
}
