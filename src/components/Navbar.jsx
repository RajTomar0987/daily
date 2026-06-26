import { Link, NavLink } from 'react-router-dom';

function Navbar() {
  return (
    <header className="topbar">
      <nav className="navbar" aria-label="Primary navigation">
        <Link to="/home" className="brand">Dailyvine</Link>
        <div className="nav-links">
          <NavLink to="/home">Home</NavLink>
          <NavLink to="/movies">Movies</NavLink>
          <NavLink to="/anime">Anime</NavLink>
          <NavLink to="/tvshows">TV Shows</NavLink>
          <NavLink to="/watchlist">Watchlist</NavLink>
        </div>
        <div className="nav-actions">
          <a className="nav-btn" href="/login">Sign In</a>
        </div>
      </nav>
    </header>
  );
}

export default Navbar;
