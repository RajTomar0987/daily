import { useEffect, useState } from 'react';
import MovieRow from '../components/MovieRow';
import { usePageMeta } from '../hooks/usePageMeta';
import { CATALOG_CONFIGS, fetchCatalog } from '../services/tmdbService';

function AnimePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  usePageMeta({
    title: 'Anime',
    canonicalPath: '/anime'
  });

  useEffect(() => {
    const fetchAnime = async () => {
      try {
        setLoading(true);
        setItems(await fetchCatalog(CATALOG_CONFIGS.anime));
        setError('');
      } catch (err) {
        setError('We could not load the anime catalog right now.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnime();
  }, []);

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Animated stories</p>
          <h1>Anime</h1>
        </div>
      </div>
      {error ? <div className="empty-state">{error}</div> : null}
      <MovieRow title="Anime Picks" subtitle="Popular Japanese animation" items={items} loading={loading} />
    </section>
  );
}

export default AnimePage;
