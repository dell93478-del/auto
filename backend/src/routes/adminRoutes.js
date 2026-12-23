const express = require('express');
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.use(authMiddleware, adminMiddleware);
router.get('/stats', adminController.getOverviewStats);
router.get('/bookings', adminController.listAllBookings);

module.exports = router;
