import MovieCard from './MovieCard';

function MovieRow({ title, subtitle, items = [], loading = false }) {
  return (
    <section className="content-row">
      <div className="section-heading">
        <div>
          <p className="eyebrow">{subtitle}</p>
          <h2>{title}</h2>
        </div>
      </div>
      {loading ? (
        <div className="movie-row movie-row--skeleton">
          {Array.from({ length: 6 }).map((_, index) => <div key={index} className="skeleton-card" />)}
        </div>
      ) : (
        <div className="row-shell">
          <div className="movie-row">
            {items.length ? items.map((item) => <MovieCard key={item.id || item.key} item={item} />) : <div className="empty-state">No titles found.</div>}
          </div>
        </div>
      )}
    </section>
  );
}

export default MovieRow;
