import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

function Hero({ items = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (!items.length) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [items]);

  if (!items.length) return null;

  const movie = items[activeIndex];

  return (
    <section className="hero-banner" style={{ '--hero-image': `linear-gradient(90deg, rgba(5, 7, 12, 0.96), rgba(5, 7, 12, 0.55), rgba(5, 7, 12, 0.88)), url('${movie.backdrop}')` }}>
      <div className="hero-content">
        <div className="hero-copy">
          <p className="eyebrow">Now Streaming in 4K</p>
          <h1>{movie.title}</h1>
          <p className="hero-text">{movie.description || 'Premium cinematic picks from TMDB and your watchlist.'}</p>
          <div className="meta-line">
            <span className="meta-pill">{movie.genre}</span>
            <span className="meta-pill">TMDB {movie.rating}</span>
            <span className="meta-pill">{movie.year}</span>
            <span className="meta-pill">{movie.mediaType === 'tv' ? 'Series' : 'Movie'}</span>
          </div>
          <div className="hero-actions">
            <Link className="btn btn-primary" to={ROUTES.mediaDetail(movie.mediaType, movie.id || movie.key)}>Watch Now</Link>
            <Link className="btn btn-secondary" to={ROUTES.movies}>Browse Catalog</Link>
          </div>
        </div>
      </div>
      <div className="hero-dots">
        {items.map((item, index) => (
          <button key={item.id || item.key} className={`hero-dot ${index === activeIndex ? 'is-active' : ''}`} onClick={() => setActiveIndex(index)} aria-label={`Show ${item.title}`} />
        ))}
      </div>
    </section>
  );
}

export default Hero;
