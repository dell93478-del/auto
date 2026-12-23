const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responseHandler');

function validationMiddleware(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return errorResponse(res, 'Validation failed', 400, result.array());
  }
  next();
}

module.exports = validationMiddleware;
