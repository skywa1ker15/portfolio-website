import { type CSSProperties, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { site } from '../content/site';
import { useActiveSection } from '../lib/useActiveSection';
import { ExternalLink } from './ExternalLink';

const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'practice', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
] as const;
const menuItems = [...navItems, { id: 'contact', label: 'Contact' }] as const;
const navIds = menuItems.map((item) => item.id);

// useLayoutEffect warns during server rendering; the indicator only matters in the browser.
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export function SiteHeader() {
  const { pathname } = useLocation();
  const onHome = pathname === '/';
  const active = useActiveSection(onHome ? navIds : []);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const pillRef = useRef<HTMLUListElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  // The sliding indicator follows the section in view, or the page you are on.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when the page changes too
  useBrowserLayoutEffect(() => {
    const link = pillRef.current?.querySelector<HTMLElement>('[aria-current]');
    setIndicator(link ? { left: link.offsetLeft, width: link.offsetWidth } : null);
  }, [active, pathname]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: close whenever the route changes
  useEffect(() => setMenuOpen(false), [pathname]);

  // Full-screen menu: lock scroll, move focus in, close on Escape, return focus on close.
  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menuRef.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    const toggle = toggleRef.current;
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      toggle?.focus();
    };
  }, [menuOpen]);

  return (
    <header className="site-header" data-scrolled={scrolled}>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="site-header__inner">
        <Link to="/" className="site-header__mark" aria-label={`${site.name}, home`}>
          <span className="site-header__lamp" aria-hidden="true" />
          <span>{site.name}</span>
        </Link>

        <nav className="pill-nav" aria-label="Main">
          <ul ref={pillRef} role="list">
            {indicator && (
              <li
                className="pill-nav__indicator"
                aria-hidden="true"
                style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }}
              />
            )}
            {navItems.map((item) => (
              <li key={item.id}>
                <a href={`/#${item.id}`} aria-current={active === item.id ? 'location' : undefined}>
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/services" aria-current={pathname === '/services' ? 'page' : undefined}>
                Services
              </Link>
            </li>
          </ul>
        </nav>

        <div className="site-header__actions">
          {site.cv && (
            <a className="pill-button pill-button--ghost" href={site.cv} download>
              CV
            </a>
          )}
          <a
            className="pill-button site-header__cta"
            href="/#contact"
            aria-current={active === 'contact' ? 'location' : undefined}
          >
            Get in touch
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="pill-button site-header__toggle"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      <div
        id={menuId}
        ref={menuRef}
        className="menu-overlay"
        data-open={menuOpen}
        hidden={!menuOpen}
      >
        <nav aria-label="Main menu">
          <ol className="menu-overlay__list" role="list">
            {menuItems.map((item, i) => (
              <li key={item.id} style={{ '--i': i } as CSSProperties}>
                <a href={`/#${item.id}`} onClick={() => setMenuOpen(false)}>
                  <span className="menu-overlay__index" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  {item.label}
                </a>
              </li>
            ))}
            <li style={{ '--i': menuItems.length } as CSSProperties}>
              <Link to="/services" onClick={() => setMenuOpen(false)}>
                <span className="menu-overlay__index" aria-hidden="true">
                  {String(menuItems.length + 1).padStart(2, '0')}
                </span>
                Services
              </Link>
            </li>
          </ol>
        </nav>
        <ul className="menu-overlay__profiles" role="list">
          {site.links.map((link) => (
            <li key={link.href}>
              <ExternalLink href={link.href}>{link.label}</ExternalLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
