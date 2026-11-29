import { site } from '../content/site';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p>
          {site.name}, {site.location}
        </p>
        <p className="site-footer__note">
          Designed and built by hand with React and TypeScript. No trackers.
        </p>
      </div>
    </footer>
  );
}
