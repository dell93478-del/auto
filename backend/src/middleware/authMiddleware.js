const { verifyToken } = require('../utils/generateToken');
const { errorResponse } = require('../utils/responseHandler');
const { sanitizeUser } = require('../services/authService');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, 'Authentication token missing', 401);
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    let user = null;
    if (usePrisma && prisma) {
      user = await prisma.users.findUnique({ where: { id: decoded.id } });
    } else {
      await ensureMemorySeed();
      user = memoryStore.users.find((u) => u.id === decoded.id);
    }

    if (!user || (decoded.v || 0) !== (user.tokenVersion || 0)) {
      return errorResponse(res, 'Sign in again', 401);
    }

    req.user = sanitizeUser(user);
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired authentication token', 401);
  }
}

module.exports = authMiddleware;
