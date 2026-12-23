const express = require('express');
const favouriteController = require('../controllers/favouriteController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authMiddleware);
router.get('/', favouriteController.getFavourites);
router.post('/toggle', favouriteController.toggleFavourite);

module.exports = router;
