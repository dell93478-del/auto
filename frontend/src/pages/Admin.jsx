import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { formatDate, money } from '../config/site';
import api from '../services/api';
import Sidebar from '../components/Sidebar';

const TABS = { bookings: 'Appointments', messages: 'Messages', cars: 'Cars and prices' };
const TYPES = { TEST_DRIVE: 'Test drive', PURCHASE_RESERVATION: 'Reservation' };
const STATUSES = { PENDING: 'Waiting for you', CONFIRMED: 'Confirmed', COMPLETED: 'Done', CANCELLED: 'Cancelled' };
const URLS = { bookings: '/admin/bookings', messages: '/admin/messages', cars: '/cars' };

function CarRow({ car, onSave }) {
  const [price, setPrice] = useState(car.price);
  return (
    <li className="owner-row">
      <h3>{car.name}</h3>
      <form className="row" onSubmit={(e) => { e.preventDefault(); onSave(car, { price: Number(price) }); }}>
        <input className="input owner-price" type="number" min="1" step="1" required aria-label={`Price of ${car.name}`} value={price} onChange={(e) => setPrice(e.target.value)} />
        <button className="btn btn-outline btn-sm" disabled={Number(price) === car.price}>Save price</button>
        <label className="check"><input type="checkbox" checked={car.available} onChange={(e) => onSave(car, { available: e.target.checked })} />In stock</label>
      </form>
    </li>
  );
}

export default function Admin() {
  const { user } = useAuth();
  const [tab, setTab] = useState('bookings');
  const [rows, setRows] = useState(null);
  const [note, setNote] = useState(null);

  const load = useCallback(async () => {
    try {
      setRows((await api.get(URLS[tab])).data.data);
    } catch {
      setRows([]);
      setNote({ type: 'error', text: 'We couldn’t load this. Refresh the page to try again.' });
    }
  }, [tab]);

  useEffect(() => {
    if (user?.role === 'ADMIN') load();
  }, [load, user]);

  if (user?.role !== 'ADMIN') {
    return <div className="container page"><div className="empty"><h1>This page is for the owner</h1><p className="muted">Sign in with the owner’s account to manage the site.</p></div></div>;
  }

  const save = async (method, url, body, text) => {
    setNote(null);
    try {
      await api[method](url, body);
      setNote({ type: 'success', text });
    } catch (err) {
      setNote({ type: 'error', text: err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'That didn’t work. Try again.' });
    }
    await load();
  };
  const setStatus = (b, status) => {
    if (status === 'CANCELLED' && !window.confirm(`Cancel ${b.user?.name || 'this'} appointment? They’ll get an email.`)) return;
    save('patch', `/admin/bookings/${b.id}`, { status }, status === 'COMPLETED' ? 'Marked as done.' : 'Saved. The customer gets an email.');
  };

  return (
    <div className="container page">
      <div className="page-head"><div><h1>Manage the site</h1></div></div>
      <div className="account">
        <Sidebar />
        <div className="form">
          <div className="chips" role="group" aria-label="Show">
            {Object.entries(TABS).map(([id, label]) => (
              <button type="button" key={id} className="chip" aria-pressed={id === tab} onClick={() => { if (id !== tab) { setRows(null); setNote(null); setTab(id); } }}>{label}</button>
            ))}
          </div>
          {note && <div className={`alert alert-${note.type}`} role="status">{note.text}</div>}
          {rows === null ? <p className="muted">Loading</p> : rows.length === 0 ? <p className="muted">Nothing here yet.</p> : (
            <ul>
              {tab === 'bookings' && rows.map((b) => (
                <li key={b.id} className="owner-row">
                  <div className="row owner-head">
                    <h3>{b.car?.name}</h3>
                    <span className={`status ${['PENDING', 'CONFIRMED'].includes(b.status) ? '' : 'is-off'}`}>{STATUSES[b.status]}</span>
                  </div>
                  <p>{TYPES[b.bookingType]}, {formatDate(b.scheduledDate, b.showroomCity)}, {b.showroomCity}</p>
                  <p className="muted">
                    {b.user?.name}, <a className="link" href={`tel:${b.user?.phone}`}>{b.user?.phone}</a>, <a className="link" href={`mailto:${b.user?.email}`}>{b.user?.email}</a>
                    {b.user && !b.user.isEmailVerified && ' (email not verified)'}
                  </p>
                  <p className="muted">
                    Paint: {b.car?.colors?.find((c) => c.hex === b.selectedColor)?.name || b.selectedColor}
                    {b.totalAmount > 0 && `. Deposit: ${money(b.totalAmount)}`}
                  </p>
                  {b.notes && <p className="owner-notes">{b.notes}</p>}
                  {['PENDING', 'CONFIRMED'].includes(b.status) && (
                    <div className="row">
                      {b.status === 'PENDING'
                        ? <button type="button" className="btn btn-primary btn-sm" onClick={() => setStatus(b, 'CONFIRMED')}>Confirm</button>
                        : <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(b, 'COMPLETED')}>Mark as done</button>}
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => setStatus(b, 'CANCELLED')}>Cancel</button>
                    </div>
                  )}
                </li>
              ))}
              {tab === 'messages' && rows.map((m) => (
                <li key={m.id} className="owner-row">
                  <div className="row owner-head">
                    <h3>{m.name}</h3>
                    <span className="small muted">{formatDate(m.createdAt)}</span>
                  </div>
                  <p className="muted"><a className="link" href={`mailto:${m.email}`}>{m.email}</a>{m.phone && <>, <a className="link" href={`tel:${m.phone}`}>{m.phone}</a></>}</p>
                  <p className="owner-notes">{m.message}</p>
                  <label className="check">
                    <input type="checkbox" checked={m.handled} onChange={(e) => save('patch', `/admin/messages/${m.id}`, { handled: e.target.checked }, 'Saved.')} />
                    Answered
                  </label>
                </li>
              ))}
              {tab === 'cars' && rows.map((c) => (
                <CarRow key={`${c.id}-${c.price}`} car={c} onSave={(car, change) => save('put', `/cars/${car.id}`, change, `${car.name} saved.`)} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
