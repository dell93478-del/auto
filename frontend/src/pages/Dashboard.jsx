import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { bookingService } from '../services/bookingService';
import { formatDate } from '../config/site';
import Sidebar from '../components/Sidebar';

const TYPES = { TEST_DRIVE: 'Test drive', PURCHASE_RESERVATION: 'Reservation' };
const STATUSES = { CONFIRMED: 'Confirmed', CANCELLED: 'Cancelled', PENDING: 'Waiting for us to confirm', COMPLETED: 'Completed' };

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(
    () =>
      bookingService
        .getMyBookings()
        .then(setBookings)
        .catch(() => {
          setBookings((prev) => prev || []);
          setError('We couldn’t load your appointments. Refresh the page to try again.');
        }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  const cancel = async (booking) => {
    if (!window.confirm(`Cancel your ${booking.car?.name || ''} appointment?`)) return;
    setError('');
    try {
      await bookingService.cancelBooking(booking.id);
      await load();
    } catch {
      setError('We couldn’t cancel that appointment. Try again in a moment.');
    }
  };

  const signOut = () => {
    navigate('/', { replace: true });
    setTimeout(logout, 0);
  };

  const unverified = user && !user.isEmailVerified;

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Your appointments</h1>
          <p className="muted">Signed in as {user?.name}</p>
        </div>
        <div className="row">
          <button type="button" className="btn btn-outline" onClick={signOut}>Sign out</button>
          <Link to="/booking" className="btn btn-primary">Book a test drive</Link>
        </div>
      </div>

      <div className="account">
        <Sidebar />
        <div className="form">
          {unverified && (
            <div className="panel row" style={{ justifyContent: 'space-between' }}>
              <span>Verify your email so our confirmations reach you.</span>
              <Link to="/verify-otp" className="btn btn-outline btn-sm">Verify now</Link>
            </div>
          )}
          {error && <div className="alert alert-error" role="alert">{error}</div>}
          {bookings === null ? (
            <p className="muted">Loading appointments</p>
          ) : bookings.length === 0 && !error ? (
            <div className="empty">
              <h2>No appointments yet</h2>
              <p className="muted">Book a test drive and it will appear here.</p>
            </div>
          ) : (
            <ul>
              {bookings.map((b) => (
                <li key={b.id} className="appt">
                  <div>
                    <h3>{b.car?.name || 'Car'}</h3>
                    <p className="muted">
                      {TYPES[b.bookingType] || 'Appointment'}, {formatDate(b.scheduledDate, b.showroomCity)}
                      <br />
                      {b.showroomCity}
                    </p>
                  </div>
                  <span className={`status ${b.status === 'CANCELLED' ? 'is-off' : ''}`}>{STATUSES[b.status] || b.status}</span>
                  {!['PENDING', 'CONFIRMED'].includes(b.status) ? (
                    <span />
                  ) : (
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => cancel(b)}>Cancel</button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
