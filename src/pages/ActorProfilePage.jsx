import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import MovieRow from '../components/MovieRow';
import PersonCard from '../components/PersonCard';
import { ROUTES } from '../constants/routes';
import { usePageMeta } from '../hooks/usePageMeta';
import { fetchPersonDetail } from '../services/tmdbService';

function formatDate(date) {
  if (!date) return 'Unknown';
  return new Date(date).toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}

function ActorProfilePage() {
  const { id } = useParams();
  const [actor, setActor] = useState(null);
  const [filmographyQuery, setFilmographyQuery] = useState('');
  const [showFullBiography, setShowFullBiography] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadActor = async () => {
      try {
        setLoading(true);
        setActor(await fetchPersonDetail(id));
        setError('');
      } catch (err) {
        setActor(null);
        setError('We could not load this actor profile right now. Please try again shortly.');
      } finally {
        setLoading(false);
      }
    };

    loadActor();
  }, [id]);

  usePageMeta({
    title: actor?.person?.name || 'Actor',
    canonicalPath: `/actor/${id}`,
    description: actor?.person?.biography
      ? actor.person.biography.slice(0, 150)
      : 'Explore actor biographies, known-for titles, and full filmography on Dailyvine.'
  });

  const filteredFilmography = useMemo(() => {
    const items = actor?.alsoAppearsIn || [];
    if (!filmographyQuery.trim()) return items;

    return items.filter((item) => (
      `${item.title} ${item.character} ${item.year}`.toLowerCase().includes(filmographyQuery.toLowerCase())
    ));
  }, [actor?.alsoAppearsIn, filmographyQuery]);

  const biography = actor?.person?.biography || '';
  const biographyPreview = biography.length > 360 ? `${biography.slice(0, 360).trim()}...` : biography;

  if (loading) {
    return <section className="page-shell"><div className="empty-state">Loading actor profile...</div></section>;
  }

  if (error || !actor) {
    return <section className="page-shell"><div className="empty-state">{error || 'Actor not found.'}</div></section>;
  }

  const { person, knownFor, popularMovies, popularTVShows, movieCredits, tvCredits, profiles, gallery, similarActors } = actor;

  return (
    <section className="detail-shell actor-page">
      <div className="detail-hero actor-hero" style={{ '--hero-image': `linear-gradient(90deg, rgba(5, 7, 12, 0.96), rgba(5, 7, 12, 0.5), rgba(5, 7, 12, 0.9)), url('${person.image}')` }}>
        <div className="detail-hero__content">
          <div className="detail-hero__copy">
            <p className="eyebrow">{person.knownForDepartment}</p>
            <h1>{person.name}</h1>
            <p className="detail-tagline">{person.also_known_as?.slice(0, 3).join(' - ') || 'TMDB person profile'}</p>
            <div className="meta-line">
              <span className="meta-pill">{person.gender === 1 ? 'Actor' : person.gender === 2 ? 'Actor' : person.knownForDepartment}</span>
              <span className="meta-pill">{person.popularity?.toFixed?.(0) || '0'} popularity</span>
              <span className="meta-pill">{person.place_of_birth || 'Place unavailable'}</span>
            </div>
            <p className="hero-text">{showFullBiography ? (person.biography || 'Biography unavailable for this actor.') : (biographyPreview || 'Biography unavailable for this actor.')}</p>
            {person.biography && person.biography.length > 360 ? (
              <button
                type="button"
                className="btn btn-secondary actor-bio-toggle"
                onClick={() => setShowFullBiography((current) => !current)}
              >
                {showFullBiography ? 'Read Less' : 'Read More'}
              </button>
            ) : null}
            <div className="detail-actions">
              <Link className="btn btn-secondary" to={ROUTES.search}>Back to Search</Link>
              {profiles.instagram ? <a className="btn btn-secondary" href={profiles.instagram} target="_blank" rel="noreferrer">Instagram</a> : null}
              {profiles.facebook ? <a className="btn btn-secondary" href={profiles.facebook} target="_blank" rel="noreferrer">Facebook</a> : null}
              {profiles.x ? <a className="btn btn-secondary" href={profiles.x} target="_blank" rel="noreferrer">X</a> : null}
            </div>
          </div>
          <div className="detail-poster-card actor-portrait-card">
            <img className="detail-poster" src={person.image} alt={person.name} />
          </div>
        </div>
      </div>

      <div className="detail-content-grid">
        <div className="detail-main">
          <section className="detail-section">
            <h2>Biography</h2>
            <div className="actor-biography">
              <p className="detail-description">
                {showFullBiography ? (person.biography || 'A biography is not available for this actor yet.') : (biographyPreview || 'A biography is not available for this actor yet.')}
              </p>
              {person.biography && person.biography.length > 360 ? (
                <button
                  type="button"
                  className="btn btn-secondary actor-bio-toggle"
                  onClick={() => setShowFullBiography((current) => !current)}
                >
                  {showFullBiography ? 'Read Less' : 'Read More'}
                </button>
              ) : null}
            </div>
          </section>

          <section className="detail-section">
            <h2>Known For</h2>
            <MovieRow title="Known For" subtitle="Popular highlights" items={knownFor} />
          </section>

          <section className="detail-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Filmography</p>
                <h2>Also Appears In</h2>
              </div>
            </div>
            <input
              className="search-input filmography-search"
              value={filmographyQuery}
              onChange={(event) => setFilmographyQuery(event.target.value)}
              placeholder="Search inside filmography"
              aria-label="Search actor filmography"
            />
            <div className="filmography-list">
              {filteredFilmography.length ? filteredFilmography.map((item) => (
                <Link key={item.key} className="filmography-item" to={ROUTES.mediaDetail(item.mediaType, item.id)}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.character}</p>
                  </div>
                  <span>{item.year}</span>
                </Link>
              )) : (
                <div className="empty-state">No matching credits found in this filmography.</div>
              )}
            </div>
          </section>

          {gallery.length ? (
            <section className="detail-section">
              <h2>Photo Gallery</h2>
              <div className="gallery-grid">
                {gallery.map((image) => (
                  <img key={image} src={image} alt={`${person.name} portrait`} loading="lazy" />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="detail-side">
          <div className="detail-panel">
            <h3>Actor Facts</h3>
            <div className="panel-list">
              <div>
                <span>Birthday</span>
                <p>{formatDate(person.birthday)}</p>
              </div>
              <div>
                <span>Place of Birth</span>
                <p>{person.place_of_birth || 'Unknown'}</p>
              </div>
              <div>
                <span>Known For</span>
                <p>{person.knownForDepartment}</p>
              </div>
              <div>
                <span>Movie Credits</span>
                <p>{movieCredits.length}</p>
              </div>
              <div>
                <span>TV Credits</span>
                <p>{tvCredits.length}</p>
              </div>
            </div>
          </div>

          {similarActors.length ? (
            <div className="detail-panel">
              <h3>Similar Actors</h3>
              <div className="person-grid person-grid--compact">
                {similarActors.slice(0, 6).map((personItem) => <PersonCard key={personItem.key} person={personItem} />)}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {popularMovies.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow title="Popular Movies" subtitle="Most recognized film roles" items={popularMovies} />
        </section>
      ) : null}

      {popularTVShows.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow title="Popular TV Shows" subtitle="Standout series appearances" items={popularTVShows} />
        </section>
      ) : null}

      {movieCredits.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow title="Full Movie Credits" subtitle={`${movieCredits.length} movie appearances`} items={movieCredits.slice(0, 20)} />
        </section>
      ) : null}

      {tvCredits.length ? (
        <section className="detail-section detail-section--wide">
          <MovieRow title="Full TV Credits" subtitle={`${tvCredits.length} TV appearances`} items={tvCredits.slice(0, 20)} />
        </section>
      ) : null}
    </section>
  );
}

export default ActorProfilePage;
