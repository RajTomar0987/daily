import { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import MoviesPage from './pages/MoviesPage';
import AnimePage from './pages/AnimePage';
import TVShowsPage from './pages/TVShowsPage';
import MovieDetailPage from './pages/MovieDetailPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import ProfilePage from './pages/ProfilePage';
import WatchlistPage from './pages/WatchlistPage';

function App() {
  const location = useLocation();

  useEffect(() => {
    const titles = {
      '/home': 'Dailyvine',
      '/movies': 'Movies · Dailyvine',
      '/anime': 'Anime · Dailyvine',
      '/tvshows': 'TV Shows · Dailyvine',
      '/login': 'Login · Dailyvine',
      '/signup': 'Sign Up · Dailyvine',
      '/profile': 'Profile · Dailyvine',
      '/watchlist': 'Watchlist · Dailyvine'
    };

    document.title = titles[location.pathname] || 'Dailyvine';
  }, [location.pathname]);

  return (
    <div className="app-shell">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Navigate to="/home" replace />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/movies" element={<MoviesPage />} />
          <Route path="/anime" element={<AnimePage />} />
          <Route path="/tvshows" element={<TVShowsPage />} />
          <Route path="/:mediaType/:id" element={<MovieDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/watchlist" element={<WatchlistPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
