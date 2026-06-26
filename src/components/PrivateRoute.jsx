import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function PrivateRoute({ children }) {
  const { currentUser, initializing } = useAuth();
  const location = useLocation();

  if (initializing) {
    return (
      <section className="page-shell auth-status" aria-live="polite">
        <div className="loading-spinner" aria-hidden="true" />
        <div className="empty-state">Checking your account...</div>
      </section>
    );
  }

  return currentUser ? children : <Navigate to="/login" replace state={{ from: location }} />;
}
