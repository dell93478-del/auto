import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import Sidebar from '../components/Sidebar';

export default function Profile() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [name, setName] = useState(user?.name || '');
  const [city, setCity] = useState(user?.city || '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    setName(user.name || '');
    setCity(user.city || '');
  }, [user]);

  const save = async (e) => {
    e.preventDefault();
    setSaved(false);
    setError('');
    try {
      await authService.updateProfile({ name, city });
      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(err.response?.data?.message || 'We couldn’t save your changes. Try again in a moment.');
    }
  };

  const remove = async (e) => {
    e.preventDefault();
    setDeleteError('');
    if (!window.confirm('Delete your account and all your appointments? This can’t be undone.')) return;
    try {
      await authService.deleteAccount(password);
      navigate('/', { replace: true });
      setTimeout(logout, 0);
    } catch (err) {
      setDeleteError(err.response?.data?.message || 'We couldn’t delete your account. Try again in a moment.');
    }
  };

  const verified = user?.isEmailVerified;

  return (
    <div className="container page">
      <div className="page-head"><div><h1>Your details</h1></div></div>
      <div className="account">
        <Sidebar />
        <div>
        <form onSubmit={save} className="form" style={{ maxWidth: 640 }}>
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {saved && <div className="alert alert-success" role="status">Changes saved</div>}
          <div className="form-2">
            <div className="field">
              <label htmlFor="p-name">Full name</label>
              <input id="p-name" className="input" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="p-city">City</label>
              <input id="p-city" className="input" value={city} onChange={(e) => setCity(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="p-email">Email</label>
              <input id="p-email" className="input" value={user?.email || ''} disabled />
            </div>
            <div className="field">
              <label htmlFor="p-phone">Mobile number</label>
              <input id="p-phone" className="input" value={user?.phone || ''} disabled />
            </div>
          </div>
          <div className="row">
            <span className={`status ${verified ? '' : 'is-off'}`}>
              {verified ? 'Email verified' : 'Email not verified'}
            </span>
            {!verified && <Link to="/verify-otp" className="link small">Verify now</Link>}
          </div>
          <div><button type="submit" className="btn btn-primary">Save changes</button></div>
        </form>
        {user?.role !== 'ADMIN' && (
          <details className="danger-zone">
            <summary>Delete my account</summary>
            <form onSubmit={remove} className="form">
              <p className="muted">This removes your details, appointments and saved cars. It can’t be undone.</p>
              {deleteError && <div className="alert alert-error" role="alert">{deleteError}</div>}
              <div className="field">
                <label htmlFor="p-pass">Your password</label>
                <input id="p-pass" type="password" className="input" required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div><button type="submit" className="btn btn-outline">Delete account</button></div>
            </form>
          </details>
        )}
        </div>
      </div>
    </div>
  );
}
