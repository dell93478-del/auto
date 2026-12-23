const { business } = require('./business');
const { isDev, getJwtSecret } = require('./security');

// Anything listed here would make a live site lose bookings or fail silently, so the server won't start.
function missingSettings(env = process.env) {
  const missing = [];
  try { getJwtSecret(); } catch { missing.push('JWT_SECRET: a random value of at least 32 characters'); }
  if (env.USE_PRISMA !== 'true') missing.push('USE_PRISMA=true: without the database, bookings are lost at every restart');
  if (!env.DATABASE_URL) missing.push('DATABASE_URL: the address of the PostgreSQL database');
  if (!/^https?:\/\//.test(env.CLIENT_URL || '')) missing.push('CLIENT_URL: the address of the website, for example https://www.yourname.com');
  for (const key of ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'EMAIL_FROM']) if (!env[key]) missing.push(`${key}: needed to send emails`);
  if (/example\.com/.test(env.SMTP_HOST || '')) missing.push('SMTP_HOST is still the example value');
  return missing;
}

function assertReadyForProduction() {
  if (isDev()) return;
  const missing = missingSettings();
  if (missing.length) throw new Error(`These settings are missing:\n  - ${missing.join('\n  - ')}`);
  if (business.placeholder) {
    console.warn('WARNING: frontend/src/config/business.json still has the sample phone, email and showrooms.');
  }
}

module.exports = { missingSettings, assertReadyForProduction };
