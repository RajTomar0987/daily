import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import MovieRow from '../components/MovieRow';

const TMDB_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZDEzMjJiMDUwMTM4NzNlYmE4ODZjNTM4OGZlN2ExZiIsIm5iZiI6MTc4MjQwOTY0MC4xMjk5OTk5LCJzdWIiOiI2YTNkNjlhN2MyZmJmNDcwMmI1MDVmMGMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.87orrCXtwo7R9_Qv4s8EAVRbH_1LhvqAVYFiDfaKLqI';
const POSTER_BASE = 'https://image.tmdb.org/t/p/w500';
const BACKDROP_BASE = 'https://image.tmdb.org/t/p/original';
const PROFILE_BASE = 'https://image.tmdb.org/t/p/w185';
const GALLERY_BASE = 'https://image.tmdb.org/t/p/w780';

function normalizeMovie(item, mediaType = 'movie') {
  return {
    id: item.id,
    key: `${mediaType}-${item.id}`,
    title: item.title || item.name || 'Untitled',
    description: item.overview || 'A premium cinematic experience.',
    genre: item.genres?.[0]?.name || 'Drama',
    year: (item.release_date || item.first_air_date || '').slice(0, 4) || 'TBA',
    rating: item.vote_average?.toFixed(1) || 'N/A',
    poster: item.poster_path ? `${POSTER_BASE}${item.poster_path}` : '/images/placeholder.jpg',
    backdrop: item.backdrop_path ? `${BACKDROP_BASE}${item.backdrop_path}` : '/images/placeholder.jpg',
    mediaType
  };
}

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
  const { mediaType, id } = useParams();
  const [movie, setMovie] = useState(null);
  const [cast, setCast] = useState([]);
  const [crew, setCrew] = useState([]);
  const [trailer, setTrailer] = useState(null);
  const [trailers, setTrailers] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [similar, setSimilar] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [watchlisted, setWatchlisted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [watchProviders, setWatchProviders] = useState([]);

  useEffect(() => {
    const fetchMovieData = async () => {
      setLoading(true);
      setError('');

      try {
        const storedWatchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
        setWatchlisted(storedWatchlist.includes(Number(id)));

        const [detailsRes, creditsRes, videosRes, imagesRes, recommendationsRes, similarRes, reviewsRes, providersRes] = await Promise.all([
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/credits`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/videos`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/images`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/recommendations`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/similar`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/reviews`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          }),
          axios.get(`https://api.themoviedb.org/3/${mediaType}/${id}/watch/providers`, {
            headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
          })
        ]);

        const details = detailsRes.data;
        setMovie({
          ...details,
          id: details.id,
          title: details.title || details.name,
          tagline: details.tagline,
          overview: details.overview,
          runtime: details.runtime || details.episode_run_time?.[0],
          release_date: details.release_date || details.first_air_date,
          vote_average: details.vote_average,
          genres: details.genres || [],
          production_companies: details.production_companies || [],
          spoken_languages: details.spoken_languages || [],
          production_countries: details.production_countries || [],
          poster: details.poster_path ? `${POSTER_BASE}${details.poster_path}` : '/images/placeholder.jpg',
          backdrop: details.backdrop_path ? `${BACKDROP_BASE}${details.backdrop_path}` : '/images/placeholder.jpg',
          year: (details.release_date || details.first_air_date || '').slice(0, 4) || 'TBA',
          genre: details.genres?.[0]?.name || 'Drama',
          belongs_to_collection: details.belongs_to_collection || null,
          budget: details.budget,
          revenue: details.revenue,
          status: details.status,
          homepage: details.homepage,
          imdb_id: details.imdb_id,
          original_language: details.original_language,
          mediaType
        });

        setCast((creditsRes.data.cast || []).slice(0, 12));
        setCrew(creditsRes.data.crew || []);

        const videoResults = videosRes.data.results || [];
        const officialTrailer = videoResults.find(
          (video) => video.site === 'YouTube' && video.type === 'Trailer' && video.official
        );
        setTrailer(officialTrailer || videoResults[0] || null);
        setTrailers(videoResults.filter((video) => video.site === 'YouTube').slice(0, 4));
        setGallery((imagesRes.data.backdrops || []).slice(0, 10));
        setRecommendations((recommendationsRes.data.results || []).slice(0, 8).map((item) => normalizeMovie(item, 'movie')));
        setSimilar((similarRes.data.results || []).slice(0, 8).map((item) => normalizeMovie(item, 'movie')));
        setReviews((reviewsRes.data.results || []).slice(0, 3));

        const providers = providersRes.data.results?.US?.flatrate || providersRes.data.results?.US?.rent || providersRes.data.results?.US?.buy || [];
        setWatchProviders(providers.slice(0, 6));
      } catch (err) {
        setError('We could not load this title right now. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovieData();
  }, [id]);

  const handleWatchlistToggle = () => {
    const storedWatchlist = JSON.parse(localStorage.getItem('watchlist') || '[]');
    const numericId = Number(id);
    const nextWatchlist = storedWatchlist.includes(numericId)
      ? storedWatchlist.filter((item) => item !== numericId)
      : [...storedWatchlist, numericId];

    localStorage.setItem('watchlist', JSON.stringify(nextWatchlist));
    setWatchlisted(nextWatchlist.includes(numericId));
  };

  if (loading) {
    return <section className="page-shell"><div className="empty-state">Loading movie details...</div></section>;
  }

  if (error || !movie) {
    return <section className="page-shell"><div className="empty-state">{error || 'Movie not found.'}</div></section>;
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
            <p className="hero-text">{movie.overview}</p>
            <div className="detail-actions">
              <button className="btn btn-primary" onClick={handleWatchlistToggle}>
                {watchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
              <Link className="btn btn-secondary" to="/movies">Browse Catalog</Link>
              {movie.homepage ? <a className="btn btn-secondary" href={movie.homepage} target="_blank" rel="noreferrer">Official Site</a> : null}
              {movie.imdb_id ? <a className="btn btn-secondary" href={`https://www.imdb.com/title/${movie.imdb_id}/`} target="_blank" rel="noreferrer">IMDb</a> : null}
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
            <p className="detail-description">{movie.overview}</p>
          </section>

          <section className="detail-section">
            <h2>Full Cast</h2>
            <div className="cast-row">
              {cast.map((person) => (
                <article className="cast-card" key={person.credit_id || person.id}>
                  <div className="cast-photo">
                    {person.profile_path ? (
                      <img src={`${PROFILE_BASE}${person.profile_path}`} alt={person.name} />
                    ) : (
                      <span>{person.name?.charAt(0) || 'C'}</span>
                    )}
                  </div>
                  <div>
                    <h3>{person.name}</h3>
                    <p>{person.character || 'Cast'}</p>
                  </div>
                </article>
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
                    src={`${GALLERY_BASE}${image.file_path}`}
                    alt={`${movie.title} gallery ${index + 1}`}
                    onClick={() => setSelectedImage(`${GALLERY_BASE}${image.file_path}`)}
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
                    <p>{review.content?.slice(0, 500)}{review.content?.length > 500 ? '…' : ''}</p>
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
                    {provider.logo_path ? <img src={`${POSTER_BASE}${provider.logo_path}`} alt={provider.provider_name} /> : null}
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
          <MovieRow title="Recommended for You" subtitle="Curated picks" items={recommendations} />
        </section>
      ) : null}

      {similar.length ? (
  <section className="detail-section detail-section--wide">
    <MovieRow
      title="More Like This"
      subtitle="You may also enjoy"
      items={similar}
    />
  </section>
) : null}

{selectedImage && (
  <div
    className="lightbox"
    onClick={() => setSelectedImage(null)}
  >
    <img
      src={selectedImage}
      alt="Gallery"
      className="lightbox-image"
      onClick={(e) => e.stopPropagation()}
    />
  </div>
)}

</section>
);
}

export default MovieDetailPage;

