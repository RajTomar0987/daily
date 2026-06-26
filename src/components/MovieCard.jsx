import { useState } from 'react';
import { Link } from 'react-router-dom';

function MovieCard({ item }) {
  const [watchlisted, setWatchlisted] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      const saved = JSON.parse(localStorage.getItem('watchlist') || '[]');
      return saved.includes(Number(item.id));
    } catch {
      return false;
    }
  });

  const handleWatchlistToggle = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const stored = JSON.parse(localStorage.getItem('watchlist') || '[]');
    const next = stored.includes(Number(item.id))
      ? stored.filter((entry) => entry !== Number(item.id))
      : [...stored, Number(item.id)];
    localStorage.setItem('watchlist', JSON.stringify(next));
    setWatchlisted(next.includes(Number(item.id)));
  };

  return (
    <article className="movie-card">
      <div className="card-preview" style={{ backgroundImage: `url('${item.backdrop}')` }} />
      <img className="movie-poster" src={item.poster} alt={`${item.title} poster`} loading="lazy" />
      <div className="card-top">
        <span className="quality-badge">{item.mediaType === 'tv' ? 'SERIES' : '4K'}</span>
        <span className="rating-badge">★ {item.rating}</span>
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
          <span className="rating-badge">★ {item.rating}</span>
        </div>
        <p className="card-description">{item.description || 'A premium streaming pick.'}</p>
        <div className="card-actions">
          <Link className="btn btn-primary btn-sm" to={`/${item.mediaType}/${item.id}`}>Play</Link>
          <button className="btn btn-secondary btn-sm" onClick={handleWatchlistToggle}>{watchlisted ? 'Saved' : 'Watchlist'}</button>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
