import { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Loading from './components/Loading';
import Home from './pages/Home';

const Cars = lazy(() => import('./pages/Cars'));
const CarDetails = lazy(() => import('./pages/CarDetails'));
const Configurator = lazy(() => import('./pages/Configurator'));
const InteriorStudio = lazy(() => import('./pages/InteriorStudio'));
const Favourites = lazy(() => import('./pages/Favourites'));
const Accessories = lazy(() => import('./pages/Accessories'));
const CompareCars = lazy(() => import('./pages/CompareCars'));
const Booking = lazy(() => import('./pages/Booking'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const OTPVerification = lazy(() => import('./pages/OTPVerification'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Contact = lazy(() => import('./pages/Contact'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Admin = lazy(() => import('./pages/Admin'));
const Profile = lazy(() => import('./pages/Profile'));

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
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    const section = TITLES[`/${pathname.split('/')[1]}`];
    document.title = section ? `${section} | Autoverse` : 'Autoverse | Performance and luxury cars';
  }, [pathname]);

  return (
    <div className={`app ${pathname === '/' ? 'is-dark' : ''}`}>
      <Navbar />
      <main>
        <Suspense fallback={<Loading />}>
          <Routes>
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
