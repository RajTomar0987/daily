import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { RECENT_SEARCHES_KEY, MAX_RECENT_SEARCHES } from '../constants/site';
import { ROUTES } from '../constants/routes';
import { useDebounce } from '../hooks/useDebounce';
import { fetchSearchSuggestions } from '../services/tmdbService';

function readRecentSearches() {
  if (typeof window === 'undefined') return [];

  try {
    const parsed = JSON.parse(localStorage.getItem(RECENT_SEARCHES_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecentSearch(query) {
  if (typeof window === 'undefined' || !query.trim()) return;

  const normalized = query.trim();
  const nextItems = [
    normalized,
    ...readRecentSearches().filter((entry) => entry.toLowerCase() !== normalized.toLowerCase())
  ].slice(0, MAX_RECENT_SEARCHES);

  localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(nextItems));
}

function SearchBar({ items = [], initialQuery = '', onInstantChange, variant = 'page' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const rootRef = useRef(null);
  const inputRef = useRef(null);
  const [query, setQuery] = useState(initialQuery);
  const [remoteSuggestions, setRemoteSuggestions] = useState([]);
  const [trending, setTrending] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [compactOpen, setCompactOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 280);
  const isNavbar = variant === 'navbar';
  const suggestionsId = `${variant}-search-suggestions`;

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    setRecentSearches(readRecentSearches());
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (typeof onInstantChange === 'function') {
      onInstantChange(debouncedQuery.trim());
    }
  }, [debouncedQuery, onInstantChange]);

  useEffect(() => {
    let cancelled = false;

    const loadSuggestions = async () => {
      try {
        setLoadingSuggestions(Boolean(debouncedQuery.trim()));
        const response = await fetchSearchSuggestions(debouncedQuery.trim());
        if (cancelled) return;
        setRemoteSuggestions(response.suggestions);
        setTrending(response.trending);
        setError('');
      } catch (err) {
        if (cancelled) return;
        setRemoteSuggestions([]);
        setError('Suggestions are unavailable right now.');
      } finally {
        if (!cancelled) {
          setLoadingSuggestions(false);
        }
      }
    };

    loadSuggestions();

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
        setActiveIndex(-1);
        if (isNavbar) {
          setCompactOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNavbar]);

  useEffect(() => {
    if (compactOpen) {
      inputRef.current?.focus();
    }
  }, [compactOpen]);

  const localSuggestions = useMemo(() => {
    if (!query.trim()) return [];
    return items
      .filter((item) => `${item.title} ${item.genre} ${item.year}`.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 4)
      .map((item) => ({
        id: item.id,
        key: item.key,
        title: item.title,
        subtitle: `${item.genre} - ${item.year}`,
        mediaType: item.mediaType,
        type: 'title'
      }));
  }, [items, query]);

  const suggestionItems = useMemo(() => {
    const merged = [...remoteSuggestions];

    localSuggestions.forEach((item) => {
      if (!merged.some((entry) => entry.key === item.key)) {
        merged.push(item);
      }
    });

    return merged.slice(0, 8);
  }, [localSuggestions, remoteSuggestions]);

  const quickLinks = query.trim() ? [] : recentSearches.length ? recentSearches : trending;

  const submitSearch = (nextQuery) => {
    const cleanedQuery = nextQuery.trim();
    if (!cleanedQuery) return;
    saveRecentSearch(cleanedQuery);
    setRecentSearches(readRecentSearches());
    setOpen(false);
    setCompactOpen(false);
    navigate(`${ROUTES.search}?query=${encodeURIComponent(cleanedQuery)}`);
  };

  const openSuggestion = (item) => {
    if (item.type === 'person' || item.mediaType === 'person') {
      navigate(ROUTES.actor(item.id));
    } else {
      navigate(ROUTES.mediaDetail(item.mediaType, item.id));
    }

    if (query.trim()) {
      saveRecentSearch(query);
      setRecentSearches(readRecentSearches());
    }

    setOpen(false);
    setCompactOpen(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitSearch(query);
  };

  const handleKeyDown = (event) => {
    if (!open) {
      if (event.key === 'ArrowDown') {
        setOpen(true);
      }
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((current) => Math.min(current + 1, suggestionItems.length - 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, -1));
    } else if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      if (isNavbar) {
        setCompactOpen(false);
      }
    } else if (event.key === 'Enter' && activeIndex >= 0 && suggestionItems[activeIndex]) {
      event.preventDefault();
      openSuggestion(suggestionItems[activeIndex]);
    }
  };

  return (
    <form
      className={`nav-search ${isNavbar ? 'nav-search--navbar' : 'nav-search--page'} ${compactOpen ? 'is-expanded' : ''}`}
      onSubmit={handleSubmit}
      ref={rootRef}
    >
      {isNavbar ? (
        <button
          type="button"
          className="nav-search__toggle"
          onClick={() => {
            const nextState = !compactOpen;
            setCompactOpen(nextState);
            setOpen(nextState);
            if (!nextState) {
              setActiveIndex(-1);
            }
          }}
          aria-label="Open search"
          aria-expanded={compactOpen}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </button>
      ) : null}
      <div className="nav-search__field-shell">
        <span className="nav-search__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </span>
        <input
          ref={inputRef}
          className="search-input"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => {
            if (isNavbar) {
              setCompactOpen(true);
            }
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search movies, TV shows, anime, actors..."
          aria-label="Search Dailyvine"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={open ? suggestionsId : undefined}
        />
        <button type="submit" className="nav-search__submit" aria-label="Search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" />
          </svg>
        </button>
      </div>
      {open ? (
        <div className="search-suggestions" id={suggestionsId} role="listbox">
          {loadingSuggestions && query.trim() ? (
            <div className="search-skeleton-list" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => <div key={index} className="search-skeleton" />)}
            </div>
          ) : null}

          {!loadingSuggestions && suggestionItems.length ? (
            suggestionItems.map((item, index) => (
              <button
                key={item.key}
                type="button"
                className={`suggestion-item ${index === activeIndex ? 'is-active' : ''}`}
                onClick={() => openSuggestion(item)}
                role="option"
                aria-selected={index === activeIndex}
              >
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
              </button>
            ))
          ) : null}

          {!query.trim() && quickLinks.length ? (
            <div className="search-chip-group">
              <p className="search-chip-group__title">{recentSearches.length ? 'Recent Searches' : 'Trending Searches'}</p>
              <div className="search-chip-list">
                {quickLinks.map((item) => (
                  <button key={item} type="button" className="search-chip" onClick={() => submitSearch(item)}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {!loadingSuggestions && query.trim() && !suggestionItems.length && !error ? (
            <div className="empty-state">No instant matches found. Press Enter to search the full catalog.</div>
          ) : null}

          {error ? <div className="empty-state">{error}</div> : null}
        </div>
      ) : null}
    </form>
  );
}

export default SearchBar;
