const express = require('express');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { loginLimiter, registerLimiter, otpLimiter } = require('../middleware/rateLimits');
const validationMiddleware = require('../middleware/validationMiddleware');
const {
  registerValidator,
  loginValidator,
  sendOtpValidator,
  verifyOtpValidator
} = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerLimiter, registerValidator, validationMiddleware, authController.register);
router.post('/login', loginLimiter, loginValidator, validationMiddleware, authController.login);
router.post('/logout', authController.logout);
router.post('/send-otp', otpLimiter, authMiddleware, sendOtpValidator, validationMiddleware, authController.sendOtp);
router.post('/verify-otp', otpLimiter, verifyOtpValidator, validationMiddleware, authController.verifyOtp);
router.get('/me', authMiddleware, authController.me);

module.exports = router;
