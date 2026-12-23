import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../services/authService';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (!sent) {
        const res = await authService.forgotPassword(email);
        if (import.meta.env.DEV && res?.demoCode) setCode(res.demoCode);
        setSent(true);
      } else {
        await authService.resetPassword({ email, code, password });
        navigate('/login', { replace: true, state: { message: 'Your password is changed. Sign in with the new one.' } });
      }
    } catch (err) {
      setError(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Something went wrong. Try again in a moment.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container page">
      <form className="panel form narrow" onSubmit={submit}>
        <div>
          <h1>{sent ? 'Choose a new password' : 'Forgot your password?'}</h1>
          <p className="muted">
            {sent
              ? `If ${email} has an account, we’ve emailed a 6-digit code. Check your spam folder too.`
              : 'Enter your email and we’ll send you a code to choose a new one.'}
          </p>
        </div>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        {!sent ? (
          <div className="field">
            <label htmlFor="f-email">Email</label>
            <input id="f-email" type="email" required autoComplete="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        ) : (
          <>
            <div className="field">
              <label htmlFor="f-code">6-digit code</label>
              <input id="f-code" className="input code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" title="Enter the 6-digit code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
            </div>
            <div className="field">
              <label htmlFor="f-pass">New password</label>
              <input id="f-pass" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
              <span className="small muted">At least 8 characters</span>
            </div>
          </>
        )}
        <div className="row">
          <button type="submit" className="btn btn-primary" disabled={busy}>{sent ? 'Change password' : 'Email me a code'}</button>
          {sent && <button type="button" className="btn btn-outline" onClick={() => { setSent(false); setCode(''); }}>Send another code</button>}
        </div>
        <p><Link to="/login" className="link">Back to sign in</Link></p>
      </form>
    </div>
  );
}
