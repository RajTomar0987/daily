import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { ROUTES } from '../constants/routes';

function MovieCard({ item }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isWatchlisted, toggleWatchlist } = useMediaLibrary();
  const watchlisted = isWatchlisted(item);

  const openDetail = () => {
    navigate(ROUTES.mediaDetail(item.mediaType, item.id));
  };

  const handleWatchlistToggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    const result = await toggleWatchlist(item);

    if (result?.requiresAuth) {
      navigate(ROUTES.login, { state: { from: location } });
    }
  };

  return (
    <article
      className="movie-card"
      onClick={openDetail}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDetail();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ${item.title}`}
    >
      <div className="card-preview" style={{ backgroundImage: item.backdrop ? `url('${item.backdrop}')` : undefined }} />
      <img className="movie-poster" src={item.poster} alt={`${item.title} poster`} loading="lazy" decoding="async" />
      <div className="card-top">
        <span className="quality-badge">{item.mediaType === 'tv' ? 'SERIES' : '4K'}</span>
        <span className="rating-badge">Rating {item.rating}</span>
      </div>
      <div className="card-content">
        <h3 className="card-title">{item.title}</h3>
        <div className="card-meta">
          <span>{item.year}</span>
          <span>{item.genre}</span>
        </div>
      </div>
      <div className="card-hover">
        <div className="card-hover__top">
          <span className="quality-badge">{item.mediaType === 'tv' ? 'SERIES' : '4K'}</span>
          <span className="rating-badge">Rating {item.rating}</span>
        </div>
        <p className="card-description">{item.description || 'A premium streaming pick.'}</p>
        <div className="card-actions">
          <Link
            className="btn btn-primary btn-sm"
            to={ROUTES.mediaDetail(item.mediaType, item.id)}
            onClick={(event) => event.stopPropagation()}
          >
            Open
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleWatchlistToggle}
            aria-pressed={watchlisted}
          >
            {watchlisted ? 'Saved' : 'Watchlist'}
          </button>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
