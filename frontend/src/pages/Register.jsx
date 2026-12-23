import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PictureImage from '../components/PictureImage';

const FIELDS = [
  { key: 'name', label: 'Full name', type: 'text', autoComplete: 'name' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { key: 'phone', label: 'Mobile number', type: 'tel', autoComplete: 'tel', hint: 'Include your country code.' },
  { key: 'password', label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'At least 8 characters.', minLength: 8 }
];

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await register(form);
      navigate('/verify-otp', {
        state: {
          from: state?.from,
          email: result.user?.email || form.email,
          phone: result.user?.phone || form.phone,
          demoCodes: { email: result?.otp?.email?.demoCode }
        }
      });
    } catch (err) {
      const data = err.response?.data;
      setError(data?.errors?.[0]?.msg || data?.message || 'We couldn’t create your account. Try again in a moment.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-photo">
        <PictureImage src="/images/cars/aston-db12.jpg" alt="" sizes="(max-width: 768px) 100vw, 50vw" loading="eager" />
      </div>
      <div className="auth-form">
        <form onSubmit={submit} className="form">
          <div>
            <h1>Create an account</h1>
            <p className="muted">Book test drives and keep your saved cars in one place.</p>
          </div>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {FIELDS.map((f) => (
            <div className="field" key={f.key}>
              <label htmlFor={`r-${f.key}`}>{f.label}</label>
              <input
                id={`r-${f.key}`}
                type={f.type}
                required
                minLength={f.minLength}
                autoComplete={f.autoComplete}
                aria-describedby={f.hint ? `r-${f.key}-hint` : undefined}
                className="input"
                value={form[f.key]}
                onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              />
              {f.hint && <span id={`r-${f.key}-hint`} className="small muted">{f.hint}</span>}
            </div>
          ))}
          <button type="submit" disabled={submitting} className="btn btn-primary btn-block">
            {submitting ? 'Creating account' : 'Create account'}
          </button>
          <p className="small muted">
            By creating an account you agree to our <Link to="/terms" className="link">Terms</Link> and <Link to="/privacy" className="link">Privacy</Link>.
          </p>
          <p className="muted">
            Already have an account? <Link to="/login" state={state} className="link" style={{ color: 'var(--ink)' }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
