const crypto = require('crypto');

// Development conveniences are opt-in: anything not explicitly marked as development or test
// (including a missing NODE_ENV) is treated as production.
const isDev = () => ['development', 'test'].includes(process.env.NODE_ENV);

const PLACEHOLDER_SECRETS = ['replace_with_a_strong_random_secret', 'autoverse_super_secret_jwt_key'];
let devSecret;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32 && !PLACEHOLDER_SECRETS.includes(secret)) return secret;
  if (!isDev()) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 characters.');
  }
  // Random per process, so a missing secret in development never becomes a guessable one.
  devSecret = devSecret || crypto.randomBytes(32).toString('hex');
  return devSecret;
}

module.exports = { isDev, getJwtSecret };
