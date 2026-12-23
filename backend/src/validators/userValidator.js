const { body } = require('express-validator');

const updateProfileValidator = [
  body('name').optional().isString().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters'),
  body('city').optional().isString().trim().isLength({ max: 100 }).withMessage('City must be under 100 characters'),
  body('avatarUrl').optional({ values: 'falsy' }).isURL({ protocols: ['https'], require_protocol: true }).withMessage('Picture must be an https link')
];

module.exports = { updateProfileValidator };
