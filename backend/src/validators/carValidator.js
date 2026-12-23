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

const updateCarValidator = [
  body(['name', 'tagline', 'description', 'mileage']).optional().isString().isLength({ min: 1, max: 2000 }),
  body('price').optional().isFloat({ min: 1 }).withMessage('Enter a price').toFloat(),
  body('year').optional().isInt({ min: 1950, max: 2100 }).toInt(),
  body('condition').optional().isIn(['New', 'Used']),
  body(['available', 'featured']).optional().isBoolean({ strict: true })
];

module.exports = { createCarValidator, updateCarValidator };
