import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PictureImage from '../components/PictureImage';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const signIn = async (credentials) => {
    setError('');
    setSubmitting(true);
    try {
      await login(credentials);
      navigate(state?.from || '/dashboard');
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'That email and password don’t match an account.'
          : err.response?.status === 429
            ? 'Too many failed attempts. Try again in 15 minutes.'
            : 'We can’t sign you in right now. Try again in a moment.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-photo">
        <PictureImage src="/images/cars/bmw-m5.jpg" alt="" sizes="(max-width: 768px) 100vw, 50vw" loading="eager" />
      </div>
      <div className="auth-form">
        <form
          className="form"
          onSubmit={(e) => {
            e.preventDefault();
            signIn({ email, password });
          }}
        >
          <div>
            <h1>Sign in</h1>
            <p className="muted">Manage your appointments and saved cars.</p>
          </div>
          {state?.message && !error && <div className="alert alert-success" role="status">{state.message}</div>}
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          <div className="field">
            <label htmlFor="l-email">Email</label>
            <input id="l-email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="l-pass">Password</label>
            <input id="l-pass" type="password" required autoComplete="current-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={submitting} className="btn btn-primary btn-block">
            {submitting ? 'Signing in' : 'Sign in'}
          </button>
          {/* Development only: removed from production builds. */}
          {import.meta.env.DEV && (
            <button
              type="button"
              disabled={submitting}
              className="btn btn-outline btn-block"
              onClick={() => signIn({ email: 'alex@autoverse.luxury', password: 'Autoverse@2026' })}
            >
              Use test account (development only)
            </button>
          )}
          <p className="muted"><Link to="/forgot-password" className="link" style={{ color: 'var(--ink)' }}>Forgot your password?</Link></p>
          <p className="muted">
            New here? <Link to="/register" state={state} className="link" style={{ color: 'var(--ink)' }}>Create an account</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
