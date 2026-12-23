const { body } = require('express-validator');

const createCarValidator = [
  body('name').trim().notEmpty().withMessage('Car name is required'),
  body('brandId').trim().notEmpty().withMessage('Brand ID is required'),
  body('categoryId').trim().notEmpty().withMessage('Category ID is required'),
  body('year').isInt({ min: 1990, max: 2030 }).withMessage('Valid model year is required'),
  body('price').isFloat({ min: 1000 }).withMessage('Price must be positive'),
  body('fuelType').trim().notEmpty().withMessage('Fuel type is required'),
  body('transmission').trim().notEmpty().withMessage('Transmission is required')
];

module.exports = { createCarValidator };
