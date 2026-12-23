import { Link } from 'react-router-dom';
import { SITE } from '../config/site';
import SoundCredits from './SoundCredits';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand">Autoverse</Link>
            <p className="muted" style={{ maxWidth: '34ch', marginTop: 8 }}>
              Performance and luxury cars you can explore in 3D, then drive in person.
            </p>
          </div>
          <div>
            <h2>Shop</h2>
            <ul>
              <li><Link to="/cars">All cars</Link></li>
              <li><Link to="/configurator">Customize</Link></li>
              <li><Link to="/interior">Interiors</Link></li>
              <li><Link to="/compare">Compare</Link></li>
              <li><Link to="/accessories">Accessories</Link></li>
            </ul>
          </div>
          <div>
            <h2>Your account</h2>
            <ul>
              <li><Link to="/dashboard">Appointments</Link></li>
              <li><Link to="/favourites">Saved cars</Link></li>
              <li><Link to="/profile">Your details</Link></li>
              <li><Link to="/booking">Book a test drive</Link></li>
            </ul>
          </div>
          <div>
            <h2>Contact</h2>
            <ul>
              <li><a href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
              <li><a href={`tel:${SITE.phone.replace(/[^+\d]/g, '')}`}>{SITE.phone}</a></li>
              {SITE.showrooms.map((s) => (
                <li key={s.name} className="plain">{s.name}</li>
              ))}
              <li><Link to="/contact">Send a message</Link></li>
            </ul>
          </div>
        </div>
        <SoundCredits />
        <div className="footer-base">
          <span className="row">© {new Date().getFullYear()} {SITE.name} <Link to="/privacy" className="link">Privacy</Link> <Link to="/terms" className="link">Terms</Link></span>
          <p>
            Brand names and logos belong to their respective owners. Photos and 3D models are for illustration and may
            differ from the car supplied.
          </p>
        </div>
      </div>
    </footer>
  );
}
