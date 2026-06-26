import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function SearchBar({ items = [] }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    return items.filter((item) => `${item.title} ${item.genre} ${item.year}`.toLowerCase().includes(query.toLowerCase())).slice(0, 6);
  }, [items, query]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (query.trim()) {
      navigate(`/movies?query=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form className="nav-search" onSubmit={handleSubmit}>
      <input className="search-input" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles" />
      {suggestions.length > 0 && (
        <div className="search-suggestions">
          {suggestions.map((item) => (
            <button key={item.id || item.key} type="button" className="suggestion-item" onClick={() => navigate(`/movie/${item.id || item.key}`)}>
              <strong>{item.title}</strong>
              <small>{item.genre} • {item.year}</small>
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

export default SearchBar;
