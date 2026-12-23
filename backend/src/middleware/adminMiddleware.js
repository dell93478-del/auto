const { errorResponse } = require('../utils/responseHandler');

function adminMiddleware(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return errorResponse(res, 'Administrator privileges required', 403);
  }
  next();
}

module.exports = adminMiddleware;
