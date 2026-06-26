import { useEffect, useRef, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../constants/routes';
import SearchBar from './SearchBar';

function Navbar() {
  const { currentUser, logout, initializing, loading } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Profile';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      setMenuOpen(false);
    } catch (err) {
      setMenuOpen(false);
    }
  };

  return (
    <header className="topbar">
      <nav className="navbar" aria-label="Primary navigation">
        <Link to={ROUTES.home} className="brand">Dailyvine</Link>
        <div className="nav-links">
          <NavLink to={ROUTES.home}>Home</NavLink>
          <NavLink to={ROUTES.movies}>Movies</NavLink>
          <NavLink to={ROUTES.anime}>Anime</NavLink>
          <NavLink to={ROUTES.tvShows}>TV Shows</NavLink>
          <NavLink to={ROUTES.watchlist}>Watchlist</NavLink>
          <NavLink to={ROUTES.continueWatching}>Continue Watching</NavLink>
        </div>
        <div className="nav-actions">
          <SearchBar variant="navbar" />
          {initializing ? (
            <span className="nav-btn" aria-live="polite">Loading...</span>
          ) : currentUser ? (
            <div className="profile-menu" ref={menuRef}>
              <button
                type="button"
                className="nav-btn profile-trigger"
                onClick={() => setMenuOpen((current) => !current)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                {currentUser.photoURL ? (
                  <img className="profile-avatar" src={currentUser.photoURL} alt={displayName} referrerPolicy="no-referrer" />
                ) : (
                  <span className="profile-avatar profile-avatar--fallback">{avatarLetter}</span>
                )}
                <span className="profile-trigger__name">{displayName}</span>
              </button>

              {menuOpen ? (
                <div className="profile-dropdown" role="menu">
                  <Link className="profile-dropdown__item" to={ROUTES.profile} role="menuitem" onClick={() => setMenuOpen(false)}>
                    Profile
                  </Link>
                  <button
                    type="button"
                    className="profile-dropdown__item"
                    onClick={handleLogout}
                    role="menuitem"
                    disabled={loading}
                  >
                    {loading ? 'Signing out...' : 'Sign Out'}
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <Link className="nav-btn" to={ROUTES.login}>Sign In</Link>
          )}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
