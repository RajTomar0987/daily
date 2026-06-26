import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch() {
    // Intentionally silent in production UI. The fallback keeps the app usable.
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="page-shell">
          <div className="detail-section">
            <p className="eyebrow">Application recovery</p>
            <h1>Something went wrong</h1>
            <p className="detail-description">
              Dailyvine hit an unexpected issue. Please refresh the page or return home to keep exploring.
            </p>
            <div className="detail-actions">
              <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
                Refresh
              </button>
              <Link className="btn btn-secondary" to={ROUTES.home}>
                Go Home
              </Link>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
