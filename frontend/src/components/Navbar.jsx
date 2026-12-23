import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, ShoppingBag, User, X } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCart } from '../context/CartContext';

const LINKS = [
  { to: '/cars', label: 'Cars' },
  { to: '/configurator', label: 'Customize' },
  { to: '/interior', label: 'Interiors' },
  { to: '/compare', label: 'Compare' },
  { to: '/accessories', label: 'Accessories' }
];

export default function Navbar() {
  const { isAuthenticated, logout, favouriteIds } = useAuth();
  const { totalItems } = useCart();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const signOut = () => {
    setOpen(false);
    navigate('/', { replace: true });
    setTimeout(logout, 0);
  };

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand" aria-label="Autoverse home">Autoverse</Link>

        <nav className="nav-links" aria-label="Main">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to}>{l.label}</NavLink>
          ))}
        </nav>

        <div className="nav-tools">
          <Link to="/favourites" className="icon-btn hide-sm" aria-label={`Saved cars, ${favouriteIds.length}`}>
            <Heart size={20} strokeWidth={1.7} />
            {favouriteIds.length > 0 && <span className="count">{favouriteIds.length}</span>}
          </Link>
          <Link to="/accessories" className="icon-btn" aria-label={`Accessories list, ${totalItems} items`}>
            <ShoppingBag size={20} strokeWidth={1.7} />
            {totalItems > 0 && <span className="count">{totalItems}</span>}
          </Link>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="icon-btn hide-sm"
            aria-label={isAuthenticated ? 'Your account' : 'Sign in'}
          >
            <User size={20} strokeWidth={1.7} />
          </Link>
          <Link to="/booking" className="btn btn-primary btn-sm hide-sm">Book a test drive</Link>
          <button
            type="button"
            className="icon-btn nav-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="nav-mobile" id="mobile-menu" aria-label="Mobile">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} className="nav-row">{l.label}</NavLink>
          ))}
          <NavLink to="/favourites" className="nav-row">
            Saved cars <span className="muted num">{favouriteIds.length}</span>
          </NavLink>
          <NavLink to={isAuthenticated ? '/dashboard' : '/login'} className="nav-row">
            {isAuthenticated ? 'Your account' : 'Sign in'}
          </NavLink>
          {isAuthenticated && (
            <button type="button" className="nav-row" onClick={signOut}>Sign out</button>
          )}
          <Link to="/booking" className="btn btn-primary btn-block">Book a test drive</Link>
        </nav>
      )}
    </header>
  );
}
