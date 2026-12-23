const auth = require('../services/authService');
const { createAndSendOTP, verifyEmail } = require('../services/otpService');
const { isDev } = require('../config/security');
const background = require('../utils/background');
const { successResponse } = require('../utils/responseHandler');

const handle = (fn) => async (req, res, next) => {
  try {
    await fn(req, res);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  register: handle(async (req, res) => {
    const { name, email, phone, password } = req.body;
    successResponse(res, await auth.registerUser({ name, email, phone, password }), 'Account created', 201);
  }),
  login: handle(async (req, res) => successResponse(res, await auth.loginUser(req.body), 'Login successful')),
  logout: (req, res) => successResponse(res, null, 'Logged out successfully'),
  // Codes only ever go to the signed-in user's own address.
  sendOtp: handle(async (req, res) =>
    successResponse(res, await createAndSendOTP({ target: req.user.email, channel: 'EMAIL', userId: req.user.id }), 'Code sent')),
  verifyOtp: handle(async (req, res) => successResponse(res, await verifyEmail(req.body), 'Email verified')),
  forgotPassword: handle(async (req, res) => {
    // Answer at once and the same way every time, so this can't be used to find out who has an account.
    const sending = auth.requestReset(req.body.email).catch((err) => console.error('[Email not sent]', err.message));
    background(sending);
    const sent = isDev() ? await sending : null;
    successResponse(res, sent?.demoCode ? { demoCode: sent.demoCode } : null, 'If that email has an account, a code is on its way');
  }),
  resetPassword: handle(async (req, res) => {
    const { email, code, password } = req.body;
    await auth.resetPassword({ email, code, password });
    successResponse(res, null, 'Password changed');
  }),
  me: (req, res) => successResponse(res, req.user, 'Authenticated user profile')
};
