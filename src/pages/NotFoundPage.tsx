import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="data">404</p>
      <h1 id="not-found-title">This page does not exist</h1>
      <p>The link may be old or mistyped. Everything on the site starts from the home page.</p>
      <Link className="button button--primary" to="/">
        Go to the home page
      </Link>
    </section>
  );
}
