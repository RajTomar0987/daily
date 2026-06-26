import { useEffect, useState } from 'react';
import MovieRow from '../components/MovieRow';
import { usePageMeta } from '../hooks/usePageMeta';
import { CATALOG_CONFIGS, fetchCatalog } from '../services/tmdbService';

function TVShowsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'TV Shows',
    canonicalPath: '/tvshows'
  });

  useEffect(() => {
    const fetchShows = async () => {
      try {
        setLoading(true);
        setItems(await fetchCatalog(CATALOG_CONFIGS.tv));
        setError('');
      } catch (err) {
        setError('We could not load the TV catalog right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchShows();
  }, []);

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Binge-worthy series</p>
          <h1>TV Shows</h1>
        </div>
      </div>
      {error ? <div className="empty-state">{error}</div> : null}
      <MovieRow title="Popular Series" subtitle="Fresh from TMDB" items={items} loading={loading} />
    </section>
  );
}

export default TVShowsPage;
