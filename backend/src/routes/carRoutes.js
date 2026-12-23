const express = require('express');
const carController = require('../controllers/carController');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const validationMiddleware = require('../middleware/validationMiddleware');
const { createCarValidator, updateCarValidator } = require('../validators/carValidator');

const router = express.Router();

router.get('/', carController.getAllCars);
router.get('/meta', carController.getMeta);
router.get('/:id', carController.getCar);
router.post('/', authMiddleware, adminMiddleware, createCarValidator, validationMiddleware, carController.createCar);
router.put('/:id', authMiddleware, adminMiddleware, updateCarValidator, validationMiddleware, carController.updateCar);
router.delete('/:id', authMiddleware, adminMiddleware, carController.deleteCar);

module.exports = router;
