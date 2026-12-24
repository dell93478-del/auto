// What Vercel runs to build the backend: prepares the database code, then the live database.
const { execSync } = require('child_process');
const path = require('path');

const { VERCEL_ENV, DATABASE_URL, DATABASE_URL_UNPOOLED, ADMIN_EMAIL, ADMIN_PASSWORD = '' } = process.env;
const run = (command, env = {}) =>
  execSync(command, { cwd: path.join(__dirname, '..'), stdio: 'inherit', env: { ...process.env, ...env } });

run('npx prisma generate');

// Only the live site may change the live database, never a preview.
if (VERCEL_ENV !== 'production') {
  console.log('Not the live site: the database is left alone.');
} else if (!DATABASE_URL) {
  console.warn('WARNING: no DATABASE_URL. The showroom works, but accounts, bookings and messages are off.');
} else {
  // Database changes need a direct connection. Neon calls it DATABASE_URL_UNPOOLED.
  const env = { DATABASE_URL: DATABASE_URL_UNPOOLED || DATABASE_URL, NODE_ENV: 'production' };
  run('npx prisma migrate deploy', env);
  // Without the owner's details the site still goes live. The account is created by a later deploy that has them.
  const owner = Boolean(ADMIN_EMAIL) && ADMIN_PASSWORD.length >= 12;
  if (!owner) console.warn('WARNING: ADMIN_EMAIL or ADMIN_PASSWORD (at least 12 characters) is not set, so no owner account was created.');
  run('node prisma/seed.js', owner ? env : { ...env, SKIP_OWNER: 'true' });
}
