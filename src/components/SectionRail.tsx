import { useActiveSection } from '../lib/useActiveSection';
import { homeSections } from '../routes';

const ids = homeSections.map((s) => s.id);

/**
 * Desktop-only index of the home page. It shows where the reader is and
 * lets them jump to any section. Hidden on narrow screens, where the
 * header menu does the same job.
 */
export function SectionRail() {
  const active = useActiveSection(ids) ?? 'top';
  return (
    <nav className="section-rail" aria-label="Sections on this page">
      <ol role="list">
        {homeSections.map((section) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={active === section.id ? 'location' : undefined}
            >
              {section.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
