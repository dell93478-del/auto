const { body } = require('express-validator');

const email = (field = 'email') => body(field).isString().trim().isEmail().withMessage('Enter a valid email address').toLowerCase();
const newPassword = () => body('password').isString().isLength({ min: 8, max: 72 }).withMessage('Password must be between 8 and 72 characters');
const code = () => body('code').isString().trim().matches(/^[0-9]{6}$/).withMessage('Enter the 6-digit code');

module.exports = {
  registerValidator: [
    body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Enter your full name'),
    email(),
    body('phone').isString().trim().matches(/^\+?[0-9\s-]{8,18}$/).withMessage('Enter a valid phone number'),
    newPassword()
  ],
  loginValidator: [email(), body('password').isString().notEmpty().withMessage('Password is required')],
  verifyOtpValidator: [email('target'), code()],
  forgotValidator: [email()],
  resetValidator: [email(), code(), newPassword()]
};
