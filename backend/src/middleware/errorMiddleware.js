const { errorResponse } = require('../utils/responseHandler');
const { isDev } = require('../config/security');

function errorMiddleware(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = err.message || 'Internal server error';
  if (process.env.NODE_ENV !== 'test') {
    console.error(`[AUTOVERSE Error] ${statusCode}: ${message}`);
  }
  // Unexpected errors can contain database or file details, so they stay in the server log.
  const publicMessage = statusCode >= 500 && !isDev() ? 'Something went wrong. Try again in a moment.' : message;
  return errorResponse(res, publicMessage, statusCode, err.errors || null);
}

module.exports = errorMiddleware;
