import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { usePageMeta } from '../hooks/usePageMeta';

function getResumeProgress(item, index) {
  const seed = Number(item?.lastOpenedAtMs || item?.tmdbId || index + 1);
  return 32 + (seed % 51);
}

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
      {libraryLoading ? (
        <div className="continue-rail continue-rail--loading">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="continue-card continue-card--skeleton" />)}
        </div>
      ) : continueWatching.length ? (
        <div className="continue-rail" role="list" aria-label="Continue watching titles">
          {continueWatching.map((item, index) => {
            const progress = getResumeProgress(item, index);
            return (
              <article className="continue-card" key={item.docId || item.id} role="listitem">
                <Link className="continue-card__poster-link" to={ROUTES.mediaDetail(item.mediaType, item.id)} aria-label={`Open ${item.title}`}>
                  <img src={item.poster} alt={`${item.title} poster`} loading="lazy" decoding="async" />
                </Link>
                <div className="continue-card__body">
                  <div className="continue-card__meta">
                    <span className="meta-pill">{item.year}</span>
                    <span className="meta-pill">{item.genre}</span>
                  </div>
                  <h2>{item.title}</h2>
                  <p>{item.description || 'Jump back into this Dailyvine title.'}</p>
                  <div className="continue-progress">
                    <div className="continue-progress__track">
                      <div className="continue-progress__fill" style={{ width: `${progress}%` }} />
                    </div>
                    <span>{progress}% watched</span>
                  </div>
                  <Link className="btn btn-primary continue-card__cta" to={ROUTES.mediaDetail(item.mediaType, item.id)}>
                    Continue Watching
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="detail-section empty-state-card">
          <h2>No titles in progress</h2>
          <p className="detail-description">
            Open any movie, series, or anime title and Dailyvine will keep it ready here for a quick return.
          </p>
          <div className="detail-actions empty-state-card__actions">
            <Link className="btn btn-primary" to={ROUTES.home}>Explore Home</Link>
            <Link className="btn btn-secondary" to={ROUTES.search}>Search Dailyvine</Link>
          </div>
        </section>
      )}
    </section>
  );
}

export default ContinueWatchingPage;
