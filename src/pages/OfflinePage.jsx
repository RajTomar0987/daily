import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { usePageMeta } from '../hooks/usePageMeta';

function OfflinePage() {
  usePageMeta({
    title: 'Offline',
    canonicalPath: '/offline',
    noIndex: true,
    description: 'Dailyvine is temporarily offline. Reconnect to continue browsing the discovery catalog.'
  });

  return (
    <section className="page-shell">
      <div className="detail-section">
        <p className="eyebrow">Offline</p>
        <h1>You are offline</h1>
        <p className="detail-description">
          Dailyvine needs a network connection to load fresh discovery data from TMDB. Reconnect and refresh to continue.
        </p>
        <div className="detail-actions">
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            Retry
          </button>
          <Link className="btn btn-secondary" to={ROUTES.home}>Back Home</Link>
        </div>
      </div>
    </section>
  );
}

export default OfflinePage;
