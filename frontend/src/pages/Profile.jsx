import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { authService } from '../services/authService';
import Sidebar from '../components/Sidebar';

export default function Profile() {
  const { user, refreshUser } = useAuth();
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

  const verified = user?.isEmailVerified && user?.isPhoneVerified;

  return (
    <div className="container page">
      <div className="page-head"><div><h1>Your details</h1></div></div>
      <div className="account">
        <Sidebar />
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
              {verified ? 'Email and phone verified' : 'Email or phone not verified'}
            </span>
            {!verified && <Link to="/verify-otp" className="link small">Verify now</Link>}
          </div>
          <div><button type="submit" className="btn btn-primary">Save changes</button></div>
        </form>
      </div>
    </div>
  );
}
