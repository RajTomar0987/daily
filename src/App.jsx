import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import PageLoader from './components/PageLoader';
import PrivateRoute from './components/PrivateRoute';
import { ROUTES } from './constants/routes';

const HomePage = lazy(() => import('./pages/HomePage'));
const MoviesPage = lazy(() => import('./pages/MoviesPage'));
const AnimePage = lazy(() => import('./pages/AnimePage'));
const TVShowsPage = lazy(() => import('./pages/TVShowsPage'));
const MovieDetailPage = lazy(() => import('./pages/MovieDetailPage'));
const SearchPage = lazy(() => import('./pages/SearchPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const SignupPage = lazy(() => import('./pages/SignupPage'));
const ProfilePage = lazy(() => import('./pages/ProfilePage'));
const WatchlistPage = lazy(() => import('./pages/WatchlistPage'));
const ContinueWatchingPage = lazy(() => import('./pages/ContinueWatchingPage'));
const ActorProfilePage = lazy(() => import('./pages/ActorProfilePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const OfflinePage = lazy(() => import('./pages/OfflinePage'));

function App() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Navigate to={ROUTES.home} replace />} />
              <Route path={ROUTES.home} element={<HomePage />} />
              <Route path={ROUTES.movies} element={<MoviesPage />} />
              <Route path={ROUTES.anime} element={<AnimePage />} />
              <Route path={ROUTES.tvShows} element={<TVShowsPage />} />
              <Route path="/tv-shows" element={<TVShowsPage />} />
              <Route
                path={ROUTES.continueWatching}
                element={(
                  <PrivateRoute>
                    <ContinueWatchingPage />
                  </PrivateRoute>
                )}
              />
              <Route path={ROUTES.search} element={<SearchPage />} />
              <Route path="/actor/:id" element={<ActorProfilePage />} />
              <Route path="/:mediaType/:id" element={<MovieDetailPage />} />
              <Route path={ROUTES.login} element={<LoginPage />} />
              <Route path={ROUTES.signup} element={<SignupPage />} />
              <Route
                path={ROUTES.profile}
                element={(
                  <PrivateRoute>
                    <ProfilePage />
                  </PrivateRoute>
                )}
              />
              <Route
                path={ROUTES.watchlist}
                element={(
                  <PrivateRoute>
                    <WatchlistPage />
                  </PrivateRoute>
                )}
              />
              <Route path={ROUTES.offline} element={<OfflinePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}

export default App;
