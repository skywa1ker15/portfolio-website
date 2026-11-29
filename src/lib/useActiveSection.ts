import { useEffect, useState } from 'react';

/**
 * Returns the id of the section currently crossing a line one third of the
 * way down the viewport. Returns null until the page has been observed, and
 * on pages that have none of the given sections.
 */
export function useActiveSection(ids: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join('|');

  useEffect(() => {
    const elements = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) {
      setActive(null);
      return;
    }

    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) visible.set(entry.target.id, entry.isIntersecting);
        // The last section in document order that crosses the line wins.
        const current = elements.filter((el) => visible.get(el.id)).at(-1);
        if (current) setActive(current.id);
      },
      { rootMargin: '-33% 0px -66% 0px' },
    );
    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [key]);

  return active;
}
