import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import MediaGrid from '../components/MediaGrid';
import PersonCard from '../components/PersonCard';
import { ROUTES } from '../constants/routes';
import { useInfiniteScroll } from '../hooks/useInfiniteScroll';
import { usePageMeta } from '../hooks/usePageMeta';
import { searchMulti } from '../services/tmdbService';

function SearchPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const query = searchParams.get('query')?.trim() || '';
  const [titles, setTitles] = useState([]);
  const [people, setPeople] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  usePageMeta({
    title: query ? `Search: ${query}` : 'Search',
    canonicalPath: query ? `/search?query=${encodeURIComponent(query)}` : '/search',
    description: query
      ? `Discover movies, TV shows, anime, and actors related to ${query} on Dailyvine.`
      : 'Search Dailyvine across movies, TV shows, anime, and actors.'
  });

  const mergeResults = useCallback((previous, incoming) => {
    const seen = new Set(previous.map((item) => item.key));
    return [...previous, ...incoming.filter((item) => !seen.has(item.key))];
  }, []);

  useEffect(() => {
    const fetchResults = async () => {
      if (!query) {
        setTitles([]);
        setPeople([]);
        setError('');
        setPage(1);
        setTotalPages(1);
        return;
      }

      setLoading(true);

      try {
        const response = await searchMulti(query, 1);
        setTitles(response.titles);
        setPeople(response.people);
        setPage(response.page);
        setTotalPages(response.totalPages);
        setError('');
      } catch (err) {
        setTitles([]);
        setPeople([]);
        setError('We could not search Dailyvine right now. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  const loadMore = useCallback(async () => {
    if (!query || loading || loadingMore || page >= totalPages) return;

    try {
      setLoadingMore(true);
      const response = await searchMulti(query, page + 1);
      setTitles((current) => mergeResults(current, response.titles));
      setPeople((current) => mergeResults(current, response.people));
      setPage(response.page);
      setTotalPages(response.totalPages);
    } catch (err) {
      setError('We could not load more results right now.');
    } finally {
      setLoadingMore(false);
    }
  }, [loading, loadingMore, mergeResults, page, query, totalPages]);

  const sentinelRef = useInfiniteScroll(loadMore, Boolean(query && page < totalPages));
  const titleCount = useMemo(() => titles.length, [titles.length]);
  const peopleCount = useMemo(() => people.length, [people.length]);

  return (
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Search the catalog</p>
          <h1>Search</h1>
        </div>
      </div>

      <SearchBar
        items={titles}
        initialQuery={query}
        onInstantChange={(nextQuery) => {
          if (nextQuery !== query) {
            navigate(
              nextQuery ? `${ROUTES.search}?query=${encodeURIComponent(nextQuery)}` : ROUTES.search,
              { replace: true }
            );
          }
        }}
      />

      {!query ? (
        <p className="detail-description">Search for movies, TV shows, anime, and actors across Dailyvine.</p>
      ) : (
        <div className="search-results-layout">
          <section className="detail-section">
            <h2>{`Results for "${query}"`}</h2>
            <p className="detail-description">
              {error ? error : `${titleCount} titles and ${peopleCount} actors found.`}
            </p>
          </section>

          <section className="detail-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Movies, TV, and anime</p>
                <h2>Titles</h2>
              </div>
            </div>
            <MediaGrid items={titles} loading={loading} emptyMessage="No matching titles found." />
          </section>

          <section className="detail-section">
            <div className="section-heading">
              <div>
                <p className="eyebrow">Cast and creators</p>
                <h2>Actors</h2>
              </div>
            </div>
            {loading ? (
              <div className="person-grid">
                {Array.from({ length: 6 }).map((_, index) => <div key={index} className="person-card person-card--skeleton" />)}
              </div>
            ) : people.length ? (
              <div className="person-grid">
                {people.map((person) => <PersonCard key={person.key} person={person} />)}
              </div>
            ) : (
              <div className="empty-state">No matching actors found.</div>
            )}
          </section>

          {query && page < totalPages ? (
            <div ref={sentinelRef} className="search-load-more">
              {loadingMore ? 'Loading more results...' : 'Scroll for more results'}
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

export default SearchPage;
