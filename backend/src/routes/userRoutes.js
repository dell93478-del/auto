const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const validationMiddleware = require('../middleware/validationMiddleware');
const { updateProfileValidator } = require('../validators/userValidator');

const { deleteAccount } = require('../services/authService');
const { loginLimiter } = require('../middleware/rateLimits');
const { successResponse } = require('../utils/responseHandler');

const router = express.Router();

router.get('/profile', authMiddleware, userController.getProfile);
router.put('/profile', authMiddleware, updateProfileValidator, validationMiddleware, userController.updateProfile);

router.delete('/me', loginLimiter, authMiddleware, async (req, res, next) => {
  try {
    await deleteAccount(req.user.id, String(req.body.password || ''));
    return successResponse(res, null, 'Account deleted');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
