import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../constants/routes';
import SearchBar from './SearchBar';

function Navbar() {
  const location = useLocation();
  const { currentUser, logout, initializing, loading } = useAuth();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    setProfileMenuOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen]);

  const displayName = currentUser?.displayName || currentUser?.email?.split('@')[0] || 'Profile';
  const avatarLetter = displayName.charAt(0).toUpperCase();

  const handleLogout = async () => {
    try {
      await logout();
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    } catch (err) {
      setProfileMenuOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const mobileNavItems = [
    { label: 'Home', to: ROUTES.home },
    { label: 'Movies', to: ROUTES.movies },
    { label: 'Anime', to: ROUTES.anime },
    { label: 'TV Shows', to: ROUTES.tvShows },
    ...(currentUser ? [
      { label: 'Watchlist', to: ROUTES.watchlist },
      { label: 'Continue Watching', to: ROUTES.continueWatching },
      { label: 'Profile', to: ROUTES.profile }
    ] : [])
  ];

  const desktopNavItems = [
    { label: 'Home', to: ROUTES.home },
    { label: 'Movies', to: ROUTES.movies },
    { label: 'Anime', to: ROUTES.anime },
    { label: 'TV Shows', to: ROUTES.tvShows },
    ...(currentUser ? [
      { label: 'Watchlist', to: ROUTES.watchlist },
      { label: 'Continue Watching', to: ROUTES.continueWatching }
    ] : [])
  ];

  return (
    <header className="topbar">
      <nav className="navbar" aria-label="Primary navigation">
        <button
          type="button"
          className="icon-btn nav-mobile-toggle"
          onClick={() => setMobileMenuOpen(true)}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation-drawer"
        >
          <span />
          <span />
          <span />
        </button>
        <Link to={ROUTES.home} className="brand">Dailyvine</Link>
        <div className="nav-links">
          {desktopNavItems.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {item.label}
            </NavLink>
          ))}
        </div>
        <div className="nav-actions">
          <SearchBar variant="navbar" />
          {initializing ? (
            <span className="nav-btn" aria-live="polite">Loading...</span>
          ) : currentUser ? (
            <div className="profile-menu" ref={profileMenuRef}>
              <button
                type="button"
                className="nav-btn profile-trigger"
                onClick={() => setProfileMenuOpen((current) => !current)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                {currentUser.photoURL ? (
                  <img className="profile-avatar" src={currentUser.photoURL} alt={displayName} referrerPolicy="no-referrer" />
                ) : (
                  <span className="profile-avatar profile-avatar--fallback">{avatarLetter}</span>
                )}
                <span className="profile-trigger__name">{displayName}</span>
              </button>

              {profileMenuOpen ? (
                <div className="profile-dropdown" role="menu">
                  <Link className="profile-dropdown__item" to={ROUTES.profile} role="menuitem" onClick={() => setProfileMenuOpen(false)}>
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
      <div className={`mobile-drawer ${mobileMenuOpen ? 'is-open' : ''}`} aria-hidden={!mobileMenuOpen}>
        <button
          type="button"
          className="mobile-drawer__backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Close navigation menu"
        />
        <div
          id="mobile-navigation-drawer"
          className="mobile-drawer__panel"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div className="mobile-drawer__header">
            <Link to={ROUTES.home} className="brand">Dailyvine</Link>
            <button
              type="button"
              className="icon-btn mobile-drawer__close"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation menu"
            >
              <span />
              <span />
            </button>
          </div>

          <div className="mobile-drawer__account">
            {currentUser ? (
              <>
                {currentUser.photoURL ? (
                  <img className="profile-avatar mobile-drawer__avatar" src={currentUser.photoURL} alt={displayName} referrerPolicy="no-referrer" />
                ) : (
                  <span className="profile-avatar profile-avatar--fallback mobile-drawer__avatar">{avatarLetter}</span>
                )}
                <div>
                  <strong>{displayName}</strong>
                  <p>{currentUser.email}</p>
                </div>
              </>
            ) : (
              <>
                <span className="profile-avatar profile-avatar--fallback mobile-drawer__avatar">D</span>
                <div>
                  <strong>Dailyvine</strong>
                  <p>Sign in to sync your experience</p>
                </div>
              </>
            )}
          </div>

          <div className="mobile-drawer__links">
            {mobileNavItems.map((item) => (
              <NavLink key={item.to} to={item.to} className="mobile-drawer__link" onClick={() => setMobileMenuOpen(false)}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="mobile-drawer__footer">
            {currentUser ? (
              <button
                type="button"
                className="btn btn-secondary mobile-drawer__action"
                onClick={handleLogout}
                disabled={loading}
              >
                {loading ? 'Signing out...' : 'Logout'}
              </button>
            ) : (
              <Link className="btn btn-primary mobile-drawer__action" to={ROUTES.login}>
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
