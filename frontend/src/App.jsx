import { Suspense, lazy, useEffect, useLayoutEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { usePageTransition } from './hooks/usePageTransition';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';
import Home from './pages/Home';

// A page that loads when first needed. Once it has loaded it appears at once, without a "Loading" moment.
function page(load) {
  let Loaded = null;
  const Lazy = lazy(load);
  function Page() {
    const [View] = useState(() => Loaded || Lazy);
    return <View />;
  }
  Page.load = () => load().then((m) => { Loaded = m.default; });
  return Page;
}

const Cars = page(() => import('./pages/Cars'));
const CarDetails = page(() => import('./pages/CarDetails'));
const Configurator = page(() => import('./pages/Configurator'));
const InteriorStudio = page(() => import('./pages/InteriorStudio'));
const Favourites = page(() => import('./pages/Favourites'));
const Accessories = page(() => import('./pages/Accessories'));
const CompareCars = page(() => import('./pages/CompareCars'));
const Booking = page(() => import('./pages/Booking'));
const Login = page(() => import('./pages/Login'));
const Register = page(() => import('./pages/Register'));
const OTPVerification = page(() => import('./pages/OTPVerification'));
const Dashboard = page(() => import('./pages/Dashboard'));
const ForgotPassword = page(() => import('./pages/ForgotPassword'));
const Contact = page(() => import('./pages/Contact'));
const Privacy = page(() => import('./pages/Privacy'));
const Terms = page(() => import('./pages/Terms'));
const Admin = page(() => import('./pages/Admin'));
const Profile = page(() => import('./pages/Profile'));

const TITLES = {
  '/cars': 'All cars',
  '/configurator': 'Customize',
  '/interior': 'Interiors',
  '/favourites': 'Saved cars',
  '/accessories': 'Accessories',
  '/compare': 'Compare',
  '/booking': 'Book a test drive',
  '/login': 'Sign in',
  '/register': 'Create account',
  '/verify-otp': 'Verify your email',
  '/forgot-password': 'New password',
  '/contact': 'Contact',
  '/privacy': 'Privacy',
  '/terms': 'Terms',
  '/admin': 'Manage the site',
  '/dashboard': 'Your account',
  '/profile': 'Your details'
};

const PAGES = {
  cars: Cars, configurator: Configurator, interior: InteriorStudio, favourites: Favourites, accessories: Accessories,
  compare: CompareCars, booking: Booking, login: Login, register: Register, 'verify-otp': OTPVerification,
  'forgot-password': ForgotPassword, contact: Contact, privacy: Privacy, terms: Terms, admin: Admin, dashboard: Dashboard,
  profile: Profile
};
const loadPage = async (pathname) => {
  const [, section, id] = pathname.split('/');
  await (section === 'cars' && id ? CarDetails : PAGES[section])?.load();
};

function NotFound() {
  return (
    <div className="container page">
      <div className="empty">
        <h1>Page not found</h1>
        <p className="lede">This page doesn’t exist or has moved.</p>
        <Link to="/cars" className="btn btn-primary">View all cars</Link>
      </div>
    </div>
  );
}

export default function App() {
  const location = usePageTransition(loadPage);
  const { pathname } = location;

  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a clean-up.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const section = TITLES[`/${pathname.split('/')[1]}`];
    document.title = section ? `${section} | Autoverse` : 'Autoverse | Performance and luxury cars';
  }, [pathname]);

  return (
    <div className={`app ${pathname === '/' ? 'is-dark' : ''}`}>
      <Navbar />
      <main>
        <Suspense fallback={<Loading />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/cars/:id" element={<CarDetails />} />
            <Route path="/configurator" element={<Configurator />} />
            <Route path="/configurator/:id" element={<Configurator />} />
            <Route path="/interior" element={<InteriorStudio />} />
            <Route path="/interior/:id" element={<InteriorStudio />} />
            <Route path="/favourites" element={<Favourites />} />
            <Route path="/accessories" element={<Accessories />} />
            <Route path="/compare" element={<CompareCars />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/verify-otp" element={<OTPVerification />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/admin" element={<ProtectedRoute><Admin /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
