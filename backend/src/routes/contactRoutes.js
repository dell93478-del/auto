const express = require('express');
const { body } = require('express-validator');
const messageService = require('../services/messageService');
const { contactLimiter } = require('../middleware/rateLimits');
const validate = require('../middleware/validationMiddleware');
const { successResponse } = require('../utils/responseHandler');

const router = express.Router();

router.post(
  '/',
  contactLimiter,
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name'),
  body('email').isString().trim().isEmail().withMessage('Enter a valid email address'),
  body('phone').optional({ values: 'falsy' }).isString().trim().matches(/^\+?[0-9\s-]{8,18}$/).withMessage('Enter a valid phone number'),
  body('message').isString().trim().isLength({ min: 5, max: 3000 }).withMessage('Write a message of up to 3,000 characters'),
  validate,
  async (req, res, next) => {
    try {
      // A hidden field that people never see. Only automated spam fills it in.
      if (!req.body.website) await messageService.create(req.body);
      return successResponse(res, null, 'Message sent', 201);
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
