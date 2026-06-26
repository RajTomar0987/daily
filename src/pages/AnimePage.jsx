import { useEffect, useState } from 'react';
import axios from 'axios';
import MovieRow from '../components/MovieRow';

const TMDB_ACCESS_TOKEN = 'eyJhbGciOiJIUzI1NiJ9.eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJlZDEzMjJiMDUwMTM4NzNlYmE4ODZjNTM4OGZlN2ExZiIsIm5iZiI6MTc4MjQwOTY0MC4xMjk5OTk5LCJzdWIiOiI2YTNkNjlhN2MyZmJmNDcwMmI1MDVmMGMiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.87orrCXtwo7R9_Qv4s8EAVRbH_1LhvqAVYFiDfaKLqI';

function normalizeMovie(item) {
  return {
    id: item.id,
    key: `anime-${item.id}`,
    title: item.title || item.name || 'Untitled',
    description: item.overview || 'A premium animated experience.',
    genre: 'Anime',
    year: (item.release_date || '').slice(0, 4) || 'TBA',
    rating: item.vote_average?.toFixed(1) || 'N/A',
    poster: item.poster_path ? `https://image.tmdb.org/t/p/w500${item.poster_path}` : '/images/placeholder.jpg',
    backdrop: item.backdrop_path ? `https://image.tmdb.org/t/p/original${item.backdrop_path}` : '/images/placeholder.jpg',
    mediaType: 'movie'
  };
}

function AnimePage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const fetchAnime = async () => {
      const { data } = await axios.get('https://api.themoviedb.org/3/discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc&page=1', {
        headers: { Authorization: `Bearer ${TMDB_ACCESS_TOKEN}` }
      });
      setItems(data.results.slice(0, 18).map(normalizeMovie));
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
      <MovieRow title="Anime Picks" subtitle="Popular Japanese animation" items={items} />
    </section>
  );
}

export default AnimePage;
