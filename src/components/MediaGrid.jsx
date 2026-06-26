import MovieCard from './MovieCard';

function MediaGrid({ items = [], loading = false, emptyMessage = 'No titles found.' }) {
  if (loading) {
    return (
      <div className="media-grid">
        {Array.from({ length: 12 }).map((_, index) => <div key={index} className="skeleton-card" />)}
      </div>
    );
  }

  if (!items.length) {
    return <div className="empty-state">{emptyMessage}</div>;
  }

  return (
    <div className="media-grid">
      {items.map((item) => <MovieCard key={item.id || item.key} item={item} />)}
    </div>
  );
}

export default MediaGrid;
