import { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router';
import { CursorRing } from './components/CursorRing';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { usePointerEffects } from './lib/usePointerEffects';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ServicesPage } from './pages/ServicesPage';
import { metaFor } from './routes';

/** Keeps the document title and description in step with client-side navigation. */
function useDocumentMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', meta.description);
  }, [pathname]);
  // A new page starts at the top, unless the link points at a section.
  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);
}

export function App() {
  useDocumentMeta();
  usePointerEffects();
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="aurora" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <SiteFooter />
      <CursorRing />
    </>
  );
}
