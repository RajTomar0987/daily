import MediaGrid from '../components/MediaGrid';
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
      <MediaGrid
        items={watchlist}
        loading={libraryLoading}
        emptyMessage="Your saved titles will appear here as you add them from the catalog and detail pages."
      />
    </section>
  );
}

export default WatchlistPage;
