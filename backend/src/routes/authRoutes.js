const express = require('express');
const auth = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const { loginLimiter, registerLimiter, otpLimiter, sendCodeLimiter } = require('../middleware/rateLimits');
const validate = require('../middleware/validationMiddleware');
const v = require('../validators/authValidator');

const router = express.Router();

router.post('/register', registerLimiter, v.registerValidator, validate, auth.register);
router.post('/login', loginLimiter, v.loginValidator, validate, auth.login);
router.post('/logout', auth.logout);
router.post('/send-otp', sendCodeLimiter, authMiddleware, auth.sendOtp);
router.post('/verify-otp', otpLimiter, v.verifyOtpValidator, validate, auth.verifyOtp);
router.post('/forgot-password', sendCodeLimiter, v.forgotValidator, validate, auth.forgotPassword);
router.post('/reset-password', otpLimiter, v.resetValidator, validate, auth.resetPassword);
router.get('/me', authMiddleware, auth.me);

module.exports = router;
