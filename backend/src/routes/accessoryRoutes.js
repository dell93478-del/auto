const express = require('express');
const accessoryController = require('../controllers/accessoryController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', accessoryController.getAccessories);
router.get('/:id', accessoryController.getAccessoryById);
router.post('/', authMiddleware, adminMiddleware, accessoryController.createAccessory);

module.exports = router;
