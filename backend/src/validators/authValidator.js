const { body } = require('express-validator');

const registerValidator = [
  body('name').trim().notEmpty().withMessage('Full name is required').isLength({ min: 2, max: 80 }),
  body('email').trim().isEmail().withMessage('Valid email address is required').normalizeEmail(),
  body('phone').trim().notEmpty().withMessage('Phone number is required').matches(/^\+?[0-9\s-]{8,18}$/).withMessage('Invalid phone number format'),
  body('password')
    .isString()
    .isLength({ min: 8, max: 72 })
    .withMessage('Password must be between 8 and 72 characters')
];

const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isString().notEmpty().withMessage('Password is required')
];

const sendOtpValidator = [
  body('channel').isIn(['EMAIL', 'PHONE']).withMessage('Channel must be EMAIL or PHONE')
];

const verifyOtpValidator = [
  body('target').trim().notEmpty().withMessage('Email or phone target is required'),
  body('channel').isIn(['EMAIL', 'PHONE']).withMessage('Channel must be EMAIL or PHONE'),
  body('code').isString().trim().matches(/^[0-9]{6}$/).withMessage('6-digit OTP code is required')
];

module.exports = {
  registerValidator,
  loginValidator,
  sendOtpValidator,
  verifyOtpValidator
};
