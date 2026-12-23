const express = require('express');
const { body } = require('express-validator');
const admin = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const validate = require('../middleware/validationMiddleware');

const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get('/bookings', admin.listBookings);
router.patch('/bookings/:id', body('status').isIn(['CONFIRMED', 'COMPLETED', 'CANCELLED']), validate, admin.setBookingStatus);
router.get('/messages', admin.listMessages);
router.patch('/messages/:id', body('handled').isBoolean({ strict: true }), validate, admin.setMessageHandled);

module.exports = router;
