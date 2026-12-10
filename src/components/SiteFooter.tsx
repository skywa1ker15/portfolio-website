import { Link } from 'react-router';
import { site } from '../content/site';
import { homeSections } from '../routes';
import { ExternalLink } from './ExternalLink';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__columns">
          <nav aria-label="Footer">
            <p className="site-footer__heading data">Sections</p>
            <ul role="list">
              {homeSections.slice(1).map((s) => (
                <li key={s.id}>
                  <a href={`/#${s.id}`}>{s.label}</a>
                </li>
              ))}
              <li>
                <Link to="/services">Services</Link>
              </li>
            </ul>
          </nav>
          <div>
            <p className="site-footer__heading data">Profiles</p>
            <ul role="list">
              {site.links.map((l) => (
                <li key={l.href}>
                  <ExternalLink href={l.href}>{l.label}</ExternalLink>
                </li>
              ))}
            </ul>
          </div>
          <div className="site-footer__note">
            <p className="site-footer__heading data">Colophon</p>
            <p>
              Designed and built by hand with React, TypeScript and Three.js. The readings beside
              the hero are measured live on your device. No trackers.
            </p>
          </div>
        </div>
        <p className="site-footer__wordmark" aria-hidden="true">
          {site.name}
        </p>
        <div className="site-footer__base data">
          <span>{site.location}</span>
          <span>© 2026 {site.name}</span>
        </div>
      </div>
    </footer>
  );
}
