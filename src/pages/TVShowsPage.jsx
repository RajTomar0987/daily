import { useEffect, useState } from 'react';
import MediaGrid from '../components/MediaGrid';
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
      <section className="content-row catalog-grid-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Fresh from TMDB</p>
            <h2>Popular Series</h2>
          </div>
        </div>
        <MediaGrid items={items} loading={loading} emptyMessage="No TV shows found." />
      </section>
    </section>
  );
}

export default TVShowsPage;
