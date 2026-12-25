import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import { FALLBACK_CARS } from '../services/fallbackData';
import { useAuth } from '../hooks/useAuth';
import { readBuild } from '../config/build';
import { useCart } from '../context/CartContext';
import { bookingService } from '../services/bookingService';
import { DEPOSIT, SITE, formatDate, money, showroomTime } from '../config/site';
import PictureImage from '../components/PictureImage';

const TIMES = ['10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
const localDate = (daysAhead) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};
const timeLabel = (t) => new Date(`2000-01-01T${t}`).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

// The form as it was when signing in interrupted it. Kept for this tab only, until the visitor is back and signed in.
const DRAFT = 'autoverse_booking_draft';
function saveDraft(draft) {
  try {
    sessionStorage.setItem(DRAFT, JSON.stringify(draft));
  } catch {
    // Private browsing: only the car and paint are kept, in the address.
  }
}
function readDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT)) || {};
  } catch {
    return {};
  }
}

export default function Booking() {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { cars } = useCars();
  const fleet = cars.length ? cars : FALLBACK_CARS;
  const { isAuthenticated } = useAuth();
  const { cart, totalItems, totalPrice, clearCart } = useCart();

  const [draft] = useState(readDraft);
  // A car in the address wins: it's the one the visitor just chose.
  const [carId, setCarId] = useState(params.get('car') || draft.carId || '');
  const [color, setColor] = useState(params.get('color') || (params.get('car') ? '' : draft.color) || '');
  const [type, setType] = useState(draft.type || 'TEST_DRIVE');
  const [showroom, setShowroom] = useState(draft.showroom || SITE.showrooms[0].name);
  const [date, setDate] = useState(() => draft.date || localDate(2));
  const [time, setTime] = useState(draft.time || '11:00');
  const [notes, setNotes] = useState(draft.notes || '');
  const [withParts, setWithParts] = useState(draft.withParts ?? true);
  const [withBuild, setWithBuild] = useState(draft.withBuild ?? true);
  const [confirmed, setConfirmed] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const car = fleet.find((c) => c.id === carId || c.slug === carId) || fleet[0];
  const paint = car?.colors?.find((c) => c.hex === color) || car?.colors?.find((c) => c.hex === car.defaultColor) || car?.colors?.[0];
  const build = car && readBuild(car.id);
  const reserving = type === 'PURCHASE_RESERVATION';
  const signInState = {
    from: `${location.pathname}?car=${car?.id}${paint ? `&color=${encodeURIComponent(paint.hex)}` : ''}`
  };

  useEffect(() => {
    if (isAuthenticated) sessionStorage.removeItem(DRAFT);
  }, [isAuthenticated]);

  const keepForm = () => saveDraft({ carId: car.id, color: paint?.hex, type, showroom, date, time, notes, withParts, withBuild });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isAuthenticated) {
      keepForm();
      navigate(signInState.from, { replace: true }); // so Back returns to the car now chosen
      navigate('/login', { state: signInState });
      return;
    }
    setSubmitting(true);
    const parts = withParts && cart.length
      ? `Accessories: ${cart.map((i) => `${i.qty} x ${i.name}`).join('; ')}`
      : '';
    try {
      const booking = await bookingService.createBooking({
        carId: car.id,
        bookingType: type,
        scheduledDate: showroomTime(date, time, showroom).toISOString(),
        showroomCity: showroom,
        selectedColor: paint?.hex,
        notes: [notes.trim(), withBuild && build ? `Custom build: ${build.text}` : '', parts].filter(Boolean).join('\n')
      });
      if (parts) clearCart();
      setConfirmed(booking);
      window.scrollTo(0, 0);
    } catch (err) {
      if (err.response?.status === 401) keepForm();
      setError(
        err.response?.status === 401
          ? 'Your session has ended. Sign in again to finish booking.'
          : err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'We couldn’t book that appointment. Check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!car) return null;

  if (confirmed) {
    return (
      <div className="container page">
        <div className="empty" role="status">
          <h1>{reserving ? 'We’ve received your reservation request' : 'We’ve received your test drive request'}</h1>
          <p className="lede">
            {car.name} at {confirmed.showroomCity}, {formatDate(confirmed.scheduledDate, confirmed.showroomCity)}. We’ll email you to confirm.
            {reserving && ` You pay the ${money(DEPOSIT)} deposit at the showroom.`}
          </p>
          <div className="row">
            <Link to="/dashboard" className="btn btn-primary">View appointments</Link>
            <button type="button" className="btn btn-outline" onClick={() => setConfirmed(null)}>Book another</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>Book a test drive</h1>
          <p className="lede">Choose a car, a showroom and a time that suits you.</p>
        </div>
      </div>

      <div className="booking">
        <form onSubmit={submit} className="form">
          {error && <div className="alert alert-error" role="alert">{error}</div>}

          <fieldset>
            <legend>Appointment</legend>
            <div className="choice">
              <button type="button" aria-pressed={!reserving} onClick={() => setType('TEST_DRIVE')}>
                <strong>Test drive</strong>
                <span className="small muted">Free, with no obligation</span>
              </button>
              <button type="button" aria-pressed={reserving} onClick={() => setType('PURCHASE_RESERVATION')}>
                <strong>Reserve this car</strong>
                <span className="small muted">{money(DEPOSIT)} deposit, paid at the showroom</span>
              </button>
            </div>
          </fieldset>

          <div className="field">
            <label htmlFor="b-car">Car</label>
            <select
              id="b-car"
              className="input"
              value={car.id}
              onChange={(e) => {
                setCarId(e.target.value);
                setColor('');
              }}
            >
              {fleet.map((c) => <option key={c.id} value={c.id}>{c.name}, {money(c.price)}</option>)}
            </select>
          </div>

          {car.colors?.length > 0 && (
            <fieldset>
              <legend>Preferred paint</legend>
              <div className="chips">
                {car.colors.map((c) => (
                  <button type="button" key={c.hex} className="chip" aria-pressed={c.hex === paint?.hex} onClick={() => setColor(c.hex)}>
                    <span className="swatch" style={{ background: c.hex }} />
                    {c.name}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          <div className="field">
            <label htmlFor="b-room">Showroom</label>
            <select id="b-room" className="input" value={showroom} onChange={(e) => setShowroom(e.target.value)}>
              {SITE.showrooms.map((s) => <option key={s.name}>{s.name}</option>)}
            </select>
          </div>

          <div className="form-2">
            <div className="field">
              <label htmlFor="b-date">Date</label>
              <input id="b-date" type="date" required className="input" min={localDate(1)} max={localDate(90)} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="b-time">Time</label>
              <select id="b-time" className="input" value={time} onChange={(e) => setTime(e.target.value)}>
                {TIMES.map((t) => <option key={t} value={t}>{timeLabel(t)}</option>)}
              </select>
            </div>
          </div>

          <div className="field">
            <label htmlFor="b-notes">Anything we should know? (optional)</label>
            <textarea id="b-notes" rows={3} className="input" maxLength={600} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </div>

          {build && (
            <label className="check">
              <input type="checkbox" checked={withBuild} onChange={(e) => setWithBuild(e.target.checked)} />
              Include my custom build (estimated {money(build.total)})
            </label>
          )}

          {cart.length > 0 && (
            <label className="check">
              <input type="checkbox" checked={withParts} onChange={(e) => setWithParts(e.target.checked)} />
              Include my accessories list ({totalItems} {totalItems === 1 ? 'item' : 'items'}, estimated {money(totalPrice)})
            </label>
          )}

          <div className="row" style={{ gap: 18 }}>
            <button type="submit" disabled={submitting} className="btn btn-primary">
              {!isAuthenticated ? 'Sign in to book' : submitting ? 'Sending' : reserving ? 'Request reservation' : 'Request test drive'}
            </button>
            <span className="small muted">By booking you agree to our <Link to="/terms" className="link">Terms</Link> and <Link to="/privacy" className="link">Privacy</Link>.</span>
            {!isAuthenticated && <span className="small muted">You’ll need an account to manage your appointment.</span>}
          </div>
        </form>

        <aside className="panel summary" aria-label="Summary">
          <PictureImage src={car.images?.[0]?.url} alt={car.name} sizes="(max-width: 1120px) 100vw, 36vw" loading="eager" />
          <div className="summary-body">
            <h2 style={{ fontSize: '1.25rem', lineHeight: 1.25 }}>{car.name}</h2>
            <dl>
              <div><dt>Price</dt><dd className="num">{money(car.price)}</dd></div>
              <div><dt>Paint</dt><dd>{paint?.name}</dd></div>
              <div><dt>Showroom</dt><dd>{showroom}</dd></div>
              <div><dt>When</dt><dd>{date ? formatDate(showroomTime(date, time, showroom), showroom) : 'Choose a date'}</dd></div>
              <div><dt>To pay online</dt><dd>Nothing</dd></div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
