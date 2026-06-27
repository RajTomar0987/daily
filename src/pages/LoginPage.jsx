import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../constants/routes';

function LoginPage() {
  const emailRef = useRef();
  const passwordRef = useRef();
  const [showPassword, setShowPassword] = useState(false);
  const { login, signInWithGoogle, error, setError, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;
  const redirectTo = from ? `${from.pathname || ''}${from.search || ''}${from.hash || ''}` : '/home';

  useEffect(() => {
    setError('');
  }, [setError]);

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(emailRef.current.value, passwordRef.current.value);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // setError is already called in AuthContext, so just log or handle further if needed
    }
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // setError is already called in AuthContext, so just log or handle further if needed
    }
  }

  return (
    <section className="auth-page auth-page--login">
      <div className="auth-page__backdrop">
        <div className="auth-page__showcase">
          <p className="auth-page__eyebrow">Dailyvine originals</p>
          <h1>Welcome back to your premium discovery lounge.</h1>
          <p className="auth-page__description">
            Pick up your watchlist, continue where you left off, and unlock a more cinematic way to discover movies,
            series, and anime on Dailyvine.
          </p>
          <div className="auth-page__feature-list" aria-hidden="true">
            <span>Curated recommendations</span>
            <span>Synced watchlist</span>
            <span>Continue watching</span>
          </div>
        </div>
      </div>
      <div className="auth-page__panel">
        <div className="auth-card">
          <Link to={ROUTES.home} className="auth-card__brand" aria-label="Dailyvine home">
            Daily<span>vine</span>
          </Link>
          <div className="auth-card__header">
            <h2>Welcome Back</h2>
            <p>Sign in to access your saved titles, personalized picks, and recent activity.</p>
          </div>
          {error && <p className="auth-card__error">{error}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form__field">
              <label htmlFor="email">Email</label>
              <input type="email" id="email" ref={emailRef} placeholder="you@example.com" autoComplete="email" required />
            </div>
            <div className="auth-form__field">
              <label htmlFor="password">Password</label>
              <div className="auth-form__password-shell">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  ref={passwordRef}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="auth-form__password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <div className="auth-form__meta">
              <label className="auth-checkbox" htmlFor="rememberMe">
                <input type="checkbox" id="rememberMe" defaultChecked />
                <span>Remember Me</span>
              </label>
              <button type="button" className="auth-inline-link">Forgot Password?</button>
            </div>
            <button type="submit" className="btn auth-card__submit" disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>
          <div className="auth-divider">
            <span>or</span>
          </div>
          <button type="button" onClick={handleGoogleSignIn} className="btn auth-card__google" disabled={loading}>
            <span className="auth-card__google-mark" aria-hidden="true">G</span>
            {loading ? 'Connecting...' : 'Google Sign In'}
          </button>
          <div className="auth-card__footer">
            <span>New to Dailyvine?</span>
            <Link to={ROUTES.signup}>Sign Up</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
