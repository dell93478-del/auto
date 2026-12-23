// The API on Vercel. Every /api address comes here (see vercel.json); the website's files are served by Vercel itself.
const { VERCEL_PROJECT_PRODUCTION_URL: address } = process.env;
process.env.USE_PRISMA = 'true';
process.env.TRUST_PROXY = process.env.TRUST_PROXY || '1';
if (!process.env.CLIENT_URL && address) process.env.CLIENT_URL = `https://${address}`;

let app;
try {
  require('../backend/src/config/launch').assertReadyForProduction();
  app = require('../backend/src/app');
} catch (err) {
  // The showroom still works with its built-in cars. Vercel's log shows what's missing.
  console.error('The API is off:', err.message);
  app = (req, res) => {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ success: false, message: 'This isn’t available yet. Please call or email us.' }));
  };
}

module.exports = app;
