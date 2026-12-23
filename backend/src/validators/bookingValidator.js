const { body } = require('express-validator');
const { showroom } = require('../config/business');

const MAX_DAYS_AHEAD = 365;

const createBookingValidator = [
  body('carId').isString().trim().notEmpty().withMessage('Choose a car'),
  body('bookingType').optional().isIn(['TEST_DRIVE', 'PURCHASE_RESERVATION']).withMessage('Choose a valid appointment type'),
  body('scheduledDate')
    .isISO8601({ strict: true })
    .withMessage('Choose a valid date and time')
    .bail()
    .custom((value) => {
      const time = new Date(value).getTime();
      if (!(time > Date.now())) throw new Error('Choose a date and time in the future');
      if (time > Date.now() + MAX_DAYS_AHEAD * 86400000) throw new Error('Choose a date within the next year');
      return true;
    }),
  body('showroomCity').isString().trim().custom((name) => Boolean(showroom(name))).withMessage('Choose a showroom'),
  body('selectedColor').optional({ values: 'falsy' }).matches(/^#[0-9a-f]{6}$/i).withMessage('Choose a valid color'),
  body('notes').optional({ values: 'falsy' }).isString().isLength({ max: 2000 }).withMessage('Notes must be under 2,000 characters')
];

module.exports = { createBookingValidator };
