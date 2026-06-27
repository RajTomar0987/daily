import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import MovieRow from '../components/MovieRow';
import PageLoader from '../components/PageLoader';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../contexts/AuthContext';
import { useMediaLibrary } from '../contexts/MediaLibraryContext';
import { usePageMeta } from '../hooks/usePageMeta';
import { fetchMediaDetail, getImageUrl } from '../services/tmdbService';

function formatDate(date) {
  if (!date) return 'TBA';
  return new Date(date).toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatRuntime(minutes) {
  if (!minutes) return 'N/A';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}h ${mins}m`;
}

function MovieDetailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { mediaType, id } = useParams();
  const { currentUser } = useAuth();
  const { isWatchlisted, toggleWatchlist, recordContinueWatching } = useMediaLibrary();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [crew, setCrew] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [trailers, setTrailers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [watchProviders, setWatchProviders] = useState([]);

  usePageMeta({
    title: movie?.title || 'Title',
    canonicalPath: `/${mediaType}/${id}`,
    description: movie?.overview || 'Explore cast, trailers, recommendations, and where-to-watch information on Dailyvine.',
    image: movie?.backdrop || '/favicon.svg'
  });

  useEffect(() => {
    const fetchMovieData = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await fetchMediaDetail(mediaType, id);
        setMovie(response.movie);
        setCast(response.cast);
        setCrew(response.crew);
        setTrailer(response.trailer);
        setTrailers(response.trailers);
        setGallery(response.gallery);
        setRecommendations(response.recommendations);
        setSimilar(response.similar);
        setReviews(response.reviews);
        setWatchProviders(response.watchProviders);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        setError('We could not load this title right now. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id, mediaType]);

  useEffect(() => {
    if (!selectedImage) return undefined;

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedImage(null);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [selectedImage]);

  useEffect(() => {
    if (!movie) return;
    recordContinueWatching(movie);
  }, [movie, recordContinueWatching]);

  const watchlisted = useMemo(() => (movie ? isWatchlisted(movie) : false), [isWatchlisted, movie]);

  const handleWatchlistToggle = async () => {
    if (!movie) return;

    const result = await toggleWatchlist(movie);
    if (result?.requiresAuth) {
      navigate(ROUTES.login, { state: { from: location } });
    }
  };

  if (loading) {
    return <PageLoader label="Loading title details..." />;
  }

  if (error || !movie) {
    return <section className="page-shell"><div className="empty-state">{error || 'Title not found.'}</div></section>;
  }

  const director = crew.find((person) => person.job === 'Director');
  const writers = crew.filter((person) => person.job === 'Writer' || person.job === 'Screenplay').slice(0, 4);
  const producer = crew.find((person) => person.job === 'Producer');
  const productionCompanies = movie.production_companies?.slice(0, 4) || [];
  const countries = movie.production_countries?.slice(0, 3).map((country) => country.name) || [];
  const votePercent = Math.min(100, Math.round((movie.vote_average || 0) * 10));

  return (
    <section className="detail-shell">
      <div className="detail-hero" style={{ '--hero-image': `url('${movie.backdrop}')` }}>
        <div className="detail-hero__content">
          <div className="detail-hero__copy">
            <p className="eyebrow">Now Streaming</p>
            <h1>{movie.title}</h1>
            <p className="detail-tagline">{movie.tagline || 'A cinematic experience built for late-night obsession.'}</p>
            <div className="meta-line">
              <span className="meta-pill">{movie.year}</span>
              <span className="meta-pill">{formatRuntime(movie.runtime)}</span>
              <span className="meta-pill">TMDB {movie.vote_average?.toFixed(1)}</span>
            </div>
            <p className="hero-text">{movie.overview || 'Story details are not available for this title yet.'}</p>
            <div className="detail-actions">
              <button className="btn btn-primary" onClick={handleWatchlistToggle}>
                {watchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
              <Link className="btn btn-secondary" to={movie.mediaType === 'tv' ? ROUTES.tvShows : ROUTES.movies}>
                Browse Catalog
              </Link>
              {movie.homepage ? <a className="btn btn-secondary" href={movie.homepage} target="_blank" rel="noreferrer">Official Site</a> : null}
              {movie.imdb_id ? <a className="btn btn-secondary" href={`https://www.imdb.com/title/${movie.imdb_id}/`} target="_blank" rel="noreferrer">IMDb</a> : null}
              {!currentUser ? <Link className="btn btn-secondary" to={ROUTES.login} state={{ from: location }}>Sign in to sync</Link> : null}
            </div>
          </div>
          <div className="detail-poster-card">
            <img className="detail-poster" src={movie.poster} alt={`${movie.title} poster`} />
          </div>
        </div>
      </div>

      <div className="detail-content-grid">
        <div className="detail-main">
          <div className="detail-facts">
            <div className="fact">
              <span>Release Date</span>
              <p>{formatDate(movie.release_date)}</p>
            </div>
            <div className="fact">
              <span>Runtime</span>
              <p>{formatRuntime(movie.runtime)}</p>
            </div>
            <div className="fact">
              <span>Genres</span>
              <p>{movie.genres?.map((genre) => genre.name).join(', ') || 'Drama'}</p>
            </div>
            <div className="fact">
              <span>Language</span>
              <p>{movie.spoken_languages?.[0]?.english_name || 'English'}</p>
            </div>
          </div>

          <section className="detail-section">
            <h2>Story</h2>
            <p className="detail-description">{movie.overview || 'Story details are not available for this title yet.'}</p>
          </section>

          <section className="detail-section">
            <h2>Full Cast</h2>
            <div className="cast-row">
              {cast.map((person) => (
                <Link className="cast-card" key={person.credit_id || person.id} to={ROUTES.actor(person.id)}>
                  <div className="cast-photo">
                    {person.profile_path ? (
                      <img src={person.image} alt={person.name} loading="lazy" />
                    ) : (
                      <span>{person.name?.charAt(0) || 'C'}</span>
                    )}
                  </div>
                  <div>
                    <h3>{person.name}</h3>
                    <p>{person.character || 'Cast'}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="detail-section">
            <h2>Creative Team</h2>
            <div className="crew-list">
              <div className="crew-item">
                <span>Director</span>
                <p>{director?.name || 'TBA'}</p>
              </div>
              <div className="crew-item">
                <span>Writers</span>
                <p>{writers.length ? writers.map((writer) => writer.name).join(', ') : 'TBA'}</p>
              </div>
              <div className="crew-item">
                <span>Producer</span>
                <p>{producer?.name || 'TBA'}</p>
              </div>
            </div>
          </section>

          {trailer ? (
            <section className="detail-section">
              <h2>Trailer Gallery</h2>
              <iframe
                className="trailer-frame"
                src={`https://www.youtube.com/embed/${trailer.key}`}
                title={`${movie.title} trailer`}
                allowFullScreen
              />
              {trailers.length > 1 ? (
                <div className="trailer-list">
                  {trailers.map((video) => (
                    <a key={video.id} className="trailer-pill" href={`https://www.youtube.com/watch?v=${video.key}`} target="_blank" rel="noreferrer">
                      {video.name || 'Trailer'}
                    </a>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}

          {gallery.length ? (
            <section className="detail-section">
              <h2>Image Gallery</h2>
              <div className="gallery-grid">
                {gallery.map((image, index) => (
                  <img
                    key={`${image.file_path}-${index}`}
                    src={getImageUrl(image.file_path, 'gallery')}
                    alt={`${movie.title} gallery ${index + 1}`}
                    onClick={() => setSelectedImage(getImageUrl(image.file_path, 'gallery'))}
                    loading="lazy"
                  />
                ))}
              </div>
            </section>
          ) : null}

          <section className="detail-section">
            <h2>Reviews</h2>
            {reviews.length ? (
              <div className="review-list">
                {reviews.map((review) => (
                  <article className="review-card" key={review.id}>
                    <div className="review-card__head">
                      <h3>{review.author}</h3>
                      <span>{review.author_details?.rating ? `${review.author_details.rating}/10` : 'Featured'}</span>
                    </div>
                    <p>{review.content?.slice(0, 500)}{review.content?.length > 500 ? '...' : ''}</p>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">No reviews available yet.</div>
            )}
          </section>
        </div>

        <aside className="detail-side">
          <div className="detail-panel">
            <h3>At a glance</h3>
            <div className="panel-list">
              <div>
                <span>Genres</span>
                <p>{movie.genres?.map((genre) => genre.name).join(', ') || 'Drama'}</p>
              </div>
              <div>
                <span>Production</span>
                <p>{productionCompanies.map((company) => company.name).join(', ') || 'Independent'}</p>
              </div>
              <div>
                <span>Languages</span>
                <p>{movie.spoken_languages?.map((language) => language.english_name).join(', ') || 'English'}</p>
              </div>
              <div>
                <span>Country</span>
                <p>{countries.join(', ') || movie.original_language?.toUpperCase() || 'Unknown'}</p>
              </div>
              <div>
                <span>Status</span>
                <p>{movie.status || 'Released'}</p>
              </div>
            </div>
          </div>

          <div className="detail-panel">
            <h3>User Rating</h3>
            <div className="rating-meter">
              <div className="rating-meter__bar">
                <div className="rating-meter__fill" style={{ width: `${votePercent}%` }} />
              </div>
              <div className="rating-meter__text">
                <strong>{movie.vote_average?.toFixed(1)}/10</strong>
                <span>{votePercent}% of TMDB users liked it</span>
              </div>
            </div>
          </div>

          <div className="detail-panel">
            <h3>Where to Watch</h3>
            {watchProviders.length ? (
              <div className="provider-list">
                {watchProviders.map((provider) => (
                  <div key={provider.provider_id} className="provider-pill">
                    {provider.logo_path ? <img src={getImageUrl(provider.logo_path, 'poster')} alt={provider.provider_name} loading="lazy" /> : null}
                    <span>{provider.provider_name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="detail-description">Streaming availability is not available for this title right now.</p>
            )}
          </div>

          <div className="detail-panel">
            <h3>Franchise & Finance</h3>
            <div className="panel-list">
              <div>
                <span>Collection</span>
                <p>{movie.belongs_to_collection?.name || 'Standalone title'}</p>
              </div>
              <div>
                <span>Budget</span>
                <p>{movie.budget ? `$${movie.budget.toLocaleString()}` : 'N/A'}</p>
              </div>
              <div>
                <span>Revenue</span>
                <p>{movie.revenue ? `$${movie.revenue.toLocaleString()}` : 'N/A'}</p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {recommendations.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow title={movie.mediaType === 'tv' ? 'Recommended Shows' : 'Recommended Movies'} subtitle="Curated picks from TMDB" items={recommendations} />
        </section>
      ) : null}

      {similar.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow
            title={movie.mediaType === 'tv' ? 'Similar Shows' : 'Similar Movies'}
            subtitle="You may also enjoy"
            items={similar}
          />
        </section>
      ) : null}

      {selectedImage ? (
        <div
          className="lightbox"
          onClick={() => setSelectedImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button type="button" className="lightbox-close" onClick={() => setSelectedImage(null)} aria-label="Close image preview">
            Close
          </button>
          <img
            src={selectedImage}
            alt="Gallery"
            className="lightbox-image"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </section>
  );
}

export default MovieDetailPage;

