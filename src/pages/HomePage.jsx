import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import Hero from '../components/Hero';
import MovieRow from '../components/MovieRow';
import SearchBar from '../components/SearchBar';

const TMDB_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZDEzMjJiMDUwMTM4NzNlYmE4ODZjNTM4OGZlN2ExZiIsIm5iZiI6MTc4MjQwOTY0MC4xMjk5OTk5LCJzdWIiOiI2YTNkNjlhN2MyZmJmNDcwMmI1MDVmMGMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.87orrCXtwo7R9_Qv4s8EAVRbH_1LhvqAVYFiDfaKLqI';

const rowConfigs = [
  { title: 'Trending Movies', subtitle: 'Most watched this week', endpoint: 'https://api.themoviedb.org/3/trending/movie/week', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Popular Movies', subtitle: 'The films everyone is opening', endpoint: 'https://api.themoviedb.org/3/movie/popular', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Top Rated Movies', subtitle: 'Critic and audience favorites', endpoint: 'https://api.themoviedb.org/3/movie/top_rated', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Upcoming Movies', subtitle: 'Fresh arrivals on the horizon', endpoint: 'https://api.themoviedb.org/3/movie/upcoming', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Now Playing Movies', subtitle: 'Streaming and theatrical hits', endpoint: 'https://api.themoviedb.org/3/movie/now_playing', mediaType: 'movie', params: {}, count: 20 },
  { title: 'Trending Anime', subtitle: 'Popular animated adventures', endpoint: 'https://api.themoviedb.org/3/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'popularity.desc', page: 1 }, count: 20 },
  { title: 'Top Rated Anime', subtitle: 'Beloved anime classics', endpoint: 'https://api.themoviedb.org/3/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'vote_average.desc', 'vote_count.gte': 80, page: 1 }, count: 20 },
  { title: 'Airing Today', subtitle: 'TV anime currently airing', endpoint: 'https://api.themoviedb.org/3/discover/tv', mediaType: 'tv', params: { with_genres: '16', sort_by: 'popularity.desc', page: 1 }, count: 20 },
  { title: 'Popular Anime Movies', subtitle: 'Anime favorites with big momentum', endpoint: 'https://api.themoviedb.org/3/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'popularity.desc', page: 2 }, count: 20 },
  { title: 'Seasonal Anime', subtitle: 'Fresh seasonal picks', endpoint: 'https://api.themoviedb.org/3/discover/movie', mediaType: 'movie', params: { with_genres: '16', sort_by: 'primary_release_date.desc', page: 1 }, count: 20 },
  { title: 'Trending TV Shows', subtitle: 'The buzziest series this week', endpoint: 'https://api.themoviedb.org/3/trending/tv/week', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Popular TV Shows', subtitle: 'Series everyone is watching', endpoint: 'https://api.themoviedb.org/3/tv/popular', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Top Rated TV Shows', subtitle: 'Critically acclaimed series', endpoint: 'https://api.themoviedb.org/3/tv/top_rated', mediaType: 'tv', params: {}, count: 20 },
  { title: 'Airing Today', subtitle: 'New episodes airing now', endpoint: 'https://api.themoviedb.org/3/tv/airing_today', mediaType: 'tv', params: {}, count: 20 },
  { title: 'On The Air', subtitle: 'Continuing series and fresh seasons', endpoint: 'https://api.themoviedb.org/3/tv/on_the_air', mediaType: 'tv', params: {}, count: 20 }
];

function normalizeMovie(item, mediaType = 'movie') {
  const releaseDate = item.release_date || item.first_air_date || '';
  return {
    id: item.id,
    key: `${mediaType}-${item.id}`,
    title: item.title || item.name || 'Untitled',
    description: item.overview || 'A premium cinematic experience.',
    genre: item.genres?.[0]?.name || item.genre || 'Drama',
    year: releaseDate.slice(0, 4) || 'TBA',
    rating: item.vote_average?.toFixed(1) || 'N/A',
    poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '/images/placeholder.jpg',
    backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : '/images/placeholder.jpg',
    mediaType
  };
}

function HomePage() {
  const [rows, setRows] = useState(rowConfigs.map((config) => ({ ...config, items: [], loading: true })));
  const [heroItems, setHeroItems] = useState([]);
  const [catalog, setCatalog] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const headers = { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` };
        const results = await Promise.all(
          rowConfigs.map(async (config) => {
            const { data } = await axios.get(config.endpoint, { headers, params: config.params });
            const items = (data.results || []).slice(0, config.count).map((item) => normalizeMovie(item, config.mediaType));
            return { ...config, items, loading: false };
          })
        );

        const heroItems = results[0]?.items?.slice(0, 6) || [];
        setHeroItems(heroItems);
        setRows(results);
        setCatalog(results.flatMap((row) => row.items));
      } catch (error) {
        console.error(error);
      }
    };

    fetchData();
  }, []);

  const catalogForSearch = useMemo(() => catalog, [catalog]);
  const isLoading = rows.some((row) => row.loading);

  return (
    <>
      <Hero items={heroItems} />
      <section className="shell">
        <SearchBar items={catalogForSearch} />
        {isLoading ? (
          <div className="catalog-loading">
            {rowConfigs.map((row) => (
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
