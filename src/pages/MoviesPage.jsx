import { useEffect, useState } from 'react';
import MediaGrid from '../components/MediaGrid';
import { usePageMeta } from '../hooks/usePageMeta';
import { CATALOG_CONFIGS, fetchCatalog } from '../services/tmdbService';

function MoviesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Movies',
    canonicalPath: '/movies'
  });

  useEffect(() => {
    const fetchMovies = async () => {
      try {
        setLoading(true);
        setItems(await fetchCatalog(CATALOG_CONFIGS.movies));
        setError('');
      } catch (err) {
        setError('We could not load the movie catalog right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchMovies();
  }, []);

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Browse the catalog</p>
          <h1>Movies</h1>
        </div>
      </div>
      {error ? <div className="empty-state">{error}</div> : null}
      <section className="content-row catalog-grid-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Popular picks from TMDB</p>
            <h2>Featured Movies</h2>
          </div>
        </div>
        <MediaGrid items={items} loading={loading} emptyMessage="No movies found." />
      </section>
    </section>
  );
}

export default MoviesPage;
