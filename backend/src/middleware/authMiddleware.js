const { verifyToken } = require('../utils/generateToken');
const { errorResponse } = require('../utils/responseHandler');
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

    if (!user) {
      return errorResponse(res, 'User account not found', 401);
    }

    const { passwordHash, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch (err) {
    return errorResponse(res, 'Invalid or expired authentication token', 401);
  }
}

module.exports = authMiddleware;
