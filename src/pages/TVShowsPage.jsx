import { useEffect, useState } from 'react';
import axios from 'axios';
import MovieRow from '../components/MovieRow';

const TMDB_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZDEzMjJiMDUwMTM4NzNlYmE4ODZjNTM4OGZlN2ExZiIsIm5iZiI6MTc4MjQwOTY0MC4xMjk5OTk5LCJzdWIiOiI2YTNkNjlhN2MyZmJmNDcwMmI1MDVmMGMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.87orrCXtwo7R9_Qv4s8EAVRbH_1LhvqAVYFiDfaKLqI';

function normalizeMovie(item) {
  return {
    id: item.id,
    key: `tv-${item.id}`,
    title: item.name || 'Untitled',
    description: item.overview || 'A premium TV experience.',
    genre: 'TV Show',
    year: (item.first_air_date || '').slice(0, 4) || 'TBA',
    rating: item.vote_average?.toFixed(1) || 'N/A',
    poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '/images/placeholder.jpg',
    backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : '/images/placeholder.jpg',
    mediaType: 'tv'
  };
}

function TVShowsPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchShows = async () => {
      const { data } = await axios.get('https://api.themoviedb.org/3/tv/popular?page=1', {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
      });
      setItems(data.results.slice(0, 18).map(normalizeMovie));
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
      <MovieRow title="Popular Series" subtitle="Fresh from TMDB" items={items} />
    </section>
  );
}

export default TVShowsPage;
