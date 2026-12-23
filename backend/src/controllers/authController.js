const { registerUser, loginUser } = require('../services/authService');
const { createAndSendOTP, verifyOTPCode } = require('../services/otpService');
const { successResponse } = require('../utils/responseHandler');

async function register(req, res, next) {
  try {
    const result = await registerUser(req.body);
    return successResponse(res, result, 'Registration successful. Verification OTPs dispatched.', 201);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const result = await loginUser(req.body);
    return successResponse(res, result, 'Login successful');
  } catch (err) {
    next(err);
  }
}

async function logout(req, res) {
  return successResponse(res, null, 'Logged out successfully');
}

async function sendOtp(req, res, next) {
  try {
    const { channel } = req.body;
    // Codes only ever go to the signed-in user's own contact details.
    const target = channel === 'EMAIL' ? req.user.email : req.user.phone;
    const result = await createAndSendOTP({ target, channel, userId: req.user.id });
    return successResponse(res, result, `OTP dispatched via ${channel}`);
  } catch (err) {
    next(err);
  }
}

async function verifyOtp(req, res, next) {
  try {
    const result = await verifyOTPCode(req.body);
    return successResponse(res, result, 'OTP verified successfully');
  } catch (err) {
    next(err);
  }
}

async function me(req, res) {
  return successResponse(res, req.user, 'Authenticated user profile');
}

module.exports = { register, login, logout, sendOtp, verifyOtp, me };
