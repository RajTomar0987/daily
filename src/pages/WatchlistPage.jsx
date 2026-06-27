import { Link } from 'react-router-dom';
import MediaGrid from '../components/MediaGrid';
import { ROUTES } from '../constants/routes';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { usePageMeta } from '../hooks/usePageMeta';

function WatchlistPage() {
  const { watchlist, libraryLoading } = useMediaLibrary();

  usePageMeta({
    title: 'Watchlist',
    canonicalPath: '/watchlist'
  });

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Saved titles</p>
          <h1>Watchlist</h1>
        </div>
      </div>
      <p className="detail-description">Your saved titles sync across the Dailyvine experience.</p>
      {!libraryLoading && !watchlist.length ? (
        <section className="detail-section empty-state-card">
          <h2>Your watchlist is empty</h2>
          <p className="detail-description">
            Save titles from the catalog or detail pages and they will appear here across every screen size.
          </p>
          <div className="detail-actions empty-state-card__actions">
            <Link className="btn btn-primary" to={ROUTES.movies}>Browse Movies</Link>
            <Link className="btn btn-secondary" to={ROUTES.search}>Search Dailyvine</Link>
          </div>
        </section>
      ) : (
        <MediaGrid
          items={watchlist}
          loading={libraryLoading}
          emptyMessage="Your saved titles will appear here as you add them from the catalog and detail pages."
        />
      )}
    </section>
  );
}

export default WatchlistPage;
