import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { authService } from '../services/authService';
import { useAuth } from '../hooks/useAuth';

function VerifyPanel({ channel, title, target, verified, initialCode, onVerified }) {
  const [code, setCode] = useState('');
  const [testCode, setTestCode] = useState(initialCode);
  const [message, setMessage] = useState(null);
  const [busy, setBusy] = useState(false);
  const id = `code-${channel}`;

  const run = async (action) => {
    setMessage(null);
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Something went wrong. Try again in a moment.' });
    } finally {
      setBusy(false);
    }
  };

  const verify = (e) => {
    e.preventDefault();
    run(async () => {
      await authService.verifyOtp({ target, channel, code });
      await onVerified();
    });
  };

  const resend = () =>
    run(async () => {
      const res = await authService.sendOtp({ channel });
      setTestCode(res?.demoCode);
      setMessage({ type: 'success', text: 'We’ve sent a new code.' });
    });

  return (
    <form className="panel form" onSubmit={verify}>
      <div>
        <h2 style={{ fontSize: '1.25rem', lineHeight: 1.3 }}>{title}</h2>
        <p className="muted" style={{ overflowWrap: 'anywhere' }}>{target || 'Not provided'}</p>
      </div>
      {verified ? (
        <div className="alert alert-success" role="status">Verified</div>
      ) : (
        <>
          {message && <div className={`alert alert-${message.type}`} role="alert">{message.text}</div>}
          <div className="field">
            <label htmlFor={id}>6-digit code</label>
            <input
              id={id}
              className="input code"
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]{6}"
              title="Enter the 6-digit code"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
            {/* Development only: no real messages are sent locally. */}
            {import.meta.env.DEV && testCode && <span className="small muted">Test code (development only): {testCode}</span>}
          </div>
          <div className="row">
            <button type="submit" className="btn btn-primary" disabled={busy || !target}>Verify</button>
            <button type="button" className="btn btn-outline" disabled={busy || !target} onClick={resend}>Send a new code</button>
          </div>
        </>
      )}
    </form>
  );
}

export default function OTPVerification() {
  const { state } = useLocation();
  const { user, refreshUser } = useAuth();
  const [done, setDone] = useState({});

  const onVerified = (channel) => async () => {
    setDone((prev) => ({ ...prev, [channel]: true }));
    await refreshUser().catch(() => {});
  };

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Verify your details</h1>
          <p className="lede">Enter the codes we sent to your email and phone so we can confirm your appointments.</p>
        </div>
      </div>
      <div className="form-2" style={{ maxWidth: 920, alignItems: 'start' }}>
        <VerifyPanel
          channel="EMAIL"
          title="Email"
          target={state?.email || user?.email}
          verified={done.EMAIL || user?.isEmailVerified}
          initialCode={state?.demoCodes?.email}
          onVerified={onVerified('EMAIL')}
        />
        <VerifyPanel
          channel="PHONE"
          title="Phone"
          target={state?.phone || user?.phone}
          verified={done.PHONE || user?.isPhoneVerified}
          initialCode={state?.demoCodes?.phone}
          onVerified={onVerified('PHONE')}
        />
      </div>
      <p style={{ marginTop: 28 }}>
        <Link to={state?.from || '/dashboard'} className="link">Continue</Link>
      </p>
    </div>
  );
}
