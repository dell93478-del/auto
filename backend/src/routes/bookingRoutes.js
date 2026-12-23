const express = require('express');
const bookingController = require('../controllers/bookingController');
const authMiddleware = require('../middleware/authMiddleware');
const validationMiddleware = require('../middleware/validationMiddleware');
const { createBookingValidator } = require('../validators/bookingValidator');

const { bookingLimiter } = require('../middleware/rateLimits');

const router = express.Router();

router.use(authMiddleware);
router.get('/my', bookingController.getMyBookings);
router.post('/', bookingLimiter, createBookingValidator, validationMiddleware, bookingController.createBooking);
router.patch('/:id/cancel', bookingController.cancelBooking);

module.exports = router;
