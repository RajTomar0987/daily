import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function LoginPage() {
  const emailRef = useRef();
  const passwordRef = useRef();
  const { login, signInWithGoogle, error, setError, loading } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(emailRef.current.value, passwordRef.current.value);
      navigate('/');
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
    <section className="page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Dailyvine</p>
          <h1>Login to Dailyvine</h1>
        </div>
      </div>
      <p className="detail-description">Sign in to access saved titles, your watchlist, and continue watching progress on Dailyvine.</p>
      <div className="form-card">
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" ref={emailRef} required />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" ref={passwordRef} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>Login</button>
        </form>
        <div className="form-divider">OR</div>
        <button onClick={handleGoogleSignIn} className="btn btn-secondary" disabled={loading}>Login with Google</button>
        <div className="form-footer">
          Need an account? <Link to="/signup">Sign Up</Link>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
