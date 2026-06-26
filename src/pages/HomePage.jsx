import { useEffect, useState } from 'react';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import { usePageMeta } from '../hooks/usePageMeta';
import { fetchHomeRows, HOME_ROW_CONFIGS } from '../services/tmdbService';

function HomePage() {
  const [rows, setRows] = useState(HOME_ROW_CONFIGS.map((config) => ({ ...config, items: [], loading: true })));
  const [heroItems, setHeroItems] = useState([]);
  const [error, setError] = useState('');

  usePageMeta({
    title: '',
    canonicalPath: '/home'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetchHomeRows();
        setHeroItems(response.heroItems);
        setRows(response.rows);
        setError('');
      } catch (err) {
        setError('We could not load the Dailyvine homepage right now. Please try again shortly.');
      }
    };

    fetchData();
  }, []);

  const isLoading = rows.some((row) => row.loading);

  return (
    <>
      <Hero items={heroItems} />
      <section className="shell">
        {error ? (
          <div className="detail-section">
            <h2>Home feed unavailable</h2>
            <p className="detail-description">{error}</p>
          </div>
        ) : isLoading ? (
          <div className="catalog-loading">
            {HOME_ROW_CONFIGS.map((row) => (
              <section key={row.title} className="content-row">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">{row.subtitle}</p>
                    <h2>{row.title}</h2>
                  </div>
                </div>
                <div className="movie-row movie-row--skeleton">
                  {Array.from({ length: 6 }).map((_, index) => <div key={index} className="skeleton-card" />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          rows.map((row) => <MovieRow key={row.title} title={row.title} subtitle={row.subtitle} items={row.items} loading={row.loading} />)
        )}
      </section>
    </>
  );
}

export default HomePage;
