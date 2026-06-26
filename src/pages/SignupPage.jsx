import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

function SignupPage() {
  const emailRef = useRef();
  const passwordRef = useRef();
  const displayNameRef = useRef();
  const { signup, signInWithGoogle, error, setError, loading } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      setError('');
      await signup(emailRef.current.value, passwordRef.current.value, displayNameRef.current.value);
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
          <h1>Create Your Dailyvine Account</h1>
        </div>
      </div>
      <p className="detail-description">Create an account to keep your watchlist and recommendations synced across devices on Dailyvine.</p>
      <div className="form-card">
        {error && <p className="error-message">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="displayName">Display Name</label>
            <input type="text" id="displayName" ref={displayNameRef} required />
          </div>
          <div className="form-field">
            <label htmlFor="email">Email</label>
            <input type="email" id="email" ref={emailRef} required />
          </div>
          <div className="form-field">
            <label htmlFor="password">Password</label>
            <input type="password" id="password" ref={passwordRef} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>Sign Up</button>
        </form>
        <div className="form-divider">OR</div>
        <button onClick={handleGoogleSignIn} className="btn btn-secondary" disabled={loading}>Sign Up with Google</button>
        <div className="form-footer">
          Already have an account? <Link to="/login">Log In</Link>
        </div>
      </div>
    </section>
  );
}

export default SignupPage;
