const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../config/security');

function generateToken(payload) {
  return jwt.sign(payload, getJwtSecret(), {
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
}

function verifyToken(token) {
  return jwt.verify(token, getJwtSecret(), { algorithms: ['HS256'] });
}

module.exports = { generateToken, verifyToken };
