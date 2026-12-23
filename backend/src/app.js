const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const carRoutes = require('./routes/carRoutes');
const accessoryRoutes = require('./routes/accessoryRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const favouriteRoutes = require('./routes/favouriteRoutes');
const adminRoutes = require('./routes/adminRoutes');
const contactRoutes = require('./routes/contactRoutes');
const website = require('./website');
const { isDev } = require('./config/security');
const errorMiddleware = require('./middleware/errorMiddleware');

const app = express();

// Set TRUST_PROXY to the number of proxies in front of the app so rate limits see real visitor addresses.
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

app.disable('x-powered-by');
app.use(helmet({
  crossOriginResourcePolicy: false,
  strictTransportSecurity: { maxAge: 31536000, includeSubDomains: false },
  contentSecurityPolicy: {
    directives: {
      // The 3D viewer unpacks car models in a background worker with WebAssembly, and reads them as blobs.
      scriptSrc: ["'self'", "'wasm-unsafe-eval'", 'blob:'],
      workerSrc: ["'self'", 'blob:'],
      connectSrc: ["'self'", 'blob:', 'data:'],
      imgSrc: ["'self'", 'data:', 'blob:'],
      mediaSrc: ["'self'", 'blob:'],
      fontSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      upgradeInsecureRequests: null // HTTPS is enforced by the host and by HSTS
    }
  }
}));
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json({ limit: '100kb' }));
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(isDev() ? 'dev' : ':method :url :status :response-time ms', { skip: (req) => req.path === '/api/health' }));
}

app.get('/api/health', (req, res) => {
  res.json({ success: true, service: 'AUTOVERSE API', status: 'operational', timestamp: new Date().toISOString() });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/accessories', accessoryRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

app.use(website());

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

app.use(errorMiddleware);

module.exports = app;
