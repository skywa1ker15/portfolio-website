import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { site } from '../content/site';
import { useActiveSection } from '../lib/useActiveSection';

const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

const navIds = navItems.map((item) => item.id);

export function SiteHeader() {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = useActiveSection(onHome ? navIds : []);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // Close the small-screen menu on navigation and on Escape.
  // biome-ignore lint/correctness/useExhaustiveDependencies: close whenever the route changes
  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="site-header" data-scrolled={scrolled || menuOpen}>
      <div className="site-header__inner">
        <Link to="/" className="site-header__mark" aria-label={`${site.name}, home`}>
          <span className="site-header__lamp" aria-hidden="true" />
          {site.name}
        </Link>

        <button
          type="button"
          className="site-header__toggle"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <nav id={menuId} className="site-header__nav" aria-label="Main" data-open={menuOpen}>
          <ul role="list">
            {navItems.map((item) => (
              <li key={item.id}>
                <a
                  href={`/#${item.id}`}
                  aria-current={active === item.id ? 'location' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </a>
              </li>
            ))}
            {site.cv && (
              <li>
                <a className="site-header__cv" href={site.cv} download>
                  Download CV
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}
