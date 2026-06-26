function PageLoader({ label = 'Loading Dailyvine...' }) {
  return (
    <section className="page-shell auth-status" aria-live="polite">
      <div className="loading-spinner" aria-hidden="true" />
      <div className="empty-state">{label}</div>
    </section>
  );
}

export default PageLoader;
