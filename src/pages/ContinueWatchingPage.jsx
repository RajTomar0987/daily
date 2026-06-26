import MediaGrid from '../components/MediaGrid';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { usePageMeta } from '../hooks/usePageMeta';

function ContinueWatchingPage() {
  const { continueWatching, libraryLoading } = useMediaLibrary();

  usePageMeta({
    title: 'Continue Watching',
    canonicalPath: '/continue-watching'
  });

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Pick up where you left off</p>
          <h1>Continue Watching</h1>
        </div>
      </div>
      <p className="detail-description">Dailyvine records the titles you open so you can jump back in quickly.</p>
      <MediaGrid
        items={continueWatching}
        loading={libraryLoading}
        emptyMessage="Your in-progress titles will appear here as your continue watching history grows on Dailyvine."
      />
    </section>
  );
}

export default ContinueWatchingPage;
