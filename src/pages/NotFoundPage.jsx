import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { usePageMeta } from '../hooks/usePageMeta';

function NotFoundPage() {
  usePageMeta({
    title: '404',
    canonicalPath: '/404',
    noIndex: true,
    description: 'The page you requested could not be found on Dailyvine.'
  });

  return (
    <section className="page-shell">
      <div className="detail-section">
        <p className="eyebrow">404</p>
        <h1>Page not found</h1>
        <p className="detail-description">
          The page you requested is not available. Return to Dailyvine home to continue discovering movies, TV shows, anime, and actors.
        </p>
        <div className="detail-actions">
          <Link className="btn btn-primary" to={ROUTES.home}>Go Home</Link>
          <Link className="btn btn-secondary" to={ROUTES.search}>Search</Link>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
