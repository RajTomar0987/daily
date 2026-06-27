import { Link } from 'react-router-dom';
import { ROUTES } from '../constants/routes';

function Footer() {
  return (
    <footer className="footer">
      <p>(c) 2026 Dailyvine. All rights reserved.</p>
      <div className="footer-links">
        <Link to={ROUTES.profile}>Profile</Link>
        <Link to={ROUTES.watchlist}>Watchlist</Link>
        <Link to={ROUTES.continueWatching}>Continue Watching</Link>
        <Link to={ROUTES.signup}>Join</Link>
      </div>
    </footer>
  );
}

export default Footer;
