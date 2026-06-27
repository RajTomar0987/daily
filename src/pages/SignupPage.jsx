import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ROUTES } from '../constants/routes';

function SignupPage() {
  const emailRef = useRef();
  const passwordRef = useRef();
  const displayNameRef = useRef();
  const confirmPasswordRef = useRef();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { signup, signInWithGoogle, error, setError, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setError('');
  }, [setError]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (passwordRef.current.value !== confirmPasswordRef.current.value) {
      setError('Passwords do not match.');
      return;
    }

    if (passwordRef.current.value.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    try {
      setError('');
      await signup(emailRef.current.value, passwordRef.current.value, displayNameRef.current.value);
      navigate(ROUTES.home, { replace: true });
    } catch (err) {
      // setError is already called in AuthContext, so just log or handle further if needed
    }
  }

  async function handleGoogleSignIn() {
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (err) {
      // setError is already called in AuthContext, so just log or handle further if needed
    }
  }

  return (
    <section className="auth-page auth-page--signup">
      <div className="auth-page__backdrop">
        <div className="auth-page__showcase">
          <p className="auth-page__eyebrow">Start your collection</p>
          <h1>Build a discovery lounge that follows you.</h1>
          <p className="auth-page__description">
            Create a Dailyvine profile to save titles, track recent discoveries, and keep your movie, series, and anime
            picks synced across screens.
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
            <h2>Create Account</h2>
            <p>Join Dailyvine to save favorites, sync your watchlist, and personalize every discovery session.</p>
          </div>
          {error && <p className="auth-card__error">{error}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="auth-form__field">
              <label htmlFor="displayName">Display Name</label>
              <input type="text" id="displayName" ref={displayNameRef} placeholder="Your profile name" autoComplete="name" required />
            </div>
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
                  placeholder="Create your password"
                  autoComplete="new-password"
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
            <div className="auth-form__field">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="auth-form__password-shell">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  id="confirmPassword"
                  ref={confirmPasswordRef}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  required
                />
                <button
                  type="button"
                  className="auth-form__password-toggle"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                  aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                >
                  {showConfirmPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>
            <button type="submit" className="btn auth-card__submit" disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
          <div className="auth-divider">
            <span>or</span>
          </div>
          <button type="button" onClick={handleGoogleSignIn} className="btn auth-card__google" disabled={loading}>
            <span className="auth-card__google-mark" aria-hidden="true">G</span>
            {loading ? 'Connecting...' : 'Google Sign Up'}
          </button>
          <div className="auth-card__footer">
            <span>Already have an account?</span>
            <Link to={ROUTES.login}>Sign In</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SignupPage;
