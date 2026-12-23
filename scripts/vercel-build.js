// What Vercel runs for each new version: builds the website, then prepares the live database.
const { execSync } = require('child_process');
const path = require('path');

const { VERCEL_ENV, DATABASE_URL, DATABASE_URL_UNPOOLED } = process.env;
const run = (folder, command, env = {}) =>
  execSync(command, { cwd: path.join(__dirname, '..', folder), stdio: 'inherit', env: { ...process.env, ...env } });

run('backend', 'npx prisma generate');
run('frontend', 'npm run build');

// Only the live site may change the live database, never a preview.
if (VERCEL_ENV !== 'production') {
  console.log('Not the live site: the database is left alone.');
} else if (!DATABASE_URL) {
  console.warn('WARNING: no DATABASE_URL. The showroom works, but accounts, bookings and messages are off.');
} else {
  // Database changes need a direct connection. Neon calls it DATABASE_URL_UNPOOLED.
  const env = { DATABASE_URL: DATABASE_URL_UNPOOLED || DATABASE_URL, NODE_ENV: 'production' };
  run('backend', 'npx prisma migrate deploy', env);
  run('backend', 'node prisma/seed.js', env);
}
