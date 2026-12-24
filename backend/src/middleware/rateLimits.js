const rateLimit = require('express-rate-limit');
const { usePrisma } = require('../config/database');
const DatabaseStore = require('./databaseStore');

const limiter = (name, minutes, max, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message },
    ...(usePrisma && { store: new DatabaseStore(name) }),
    ...extra
  });

// Only failed sign-ins count, so normal use is never blocked.
const loginLimiter = limiter('login', 15, 10, 'Too many failed sign-in attempts. Try again in 15 minutes.', {
  skipSuccessfulRequests: true
});
const registerLimiter = limiter('register', 60, 10, 'Too many accounts created from this connection. Try again later.');
const otpLimiter = limiter('otp', 10, 25, 'Too many verification requests. Try again in 10 minutes.');

const sendCodeLimiter = limiter('sendCode', 15, 6, 'Too many codes requested. Try again in 15 minutes.');
const bookingLimiter = limiter('booking', 60, 20, 'Too many bookings from this connection. Try again later, or call us.');
const contactLimiter = limiter('contact', 60, 6, 'Too many messages from this connection. Try again later, or call us.');

module.exports = { loginLimiter, registerLimiter, otpLimiter, sendCodeLimiter, bookingLimiter, contactLimiter };
