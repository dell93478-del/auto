// The backend's start file on Vercel (see vercel.json). Elsewhere, server.js starts it.
const express = require('express');

const { VERCEL_PROJECT_PRODUCTION_URL: address } = process.env;
process.env.USE_PRISMA = 'true';
process.env.TRUST_PROXY = process.env.TRUST_PROXY || '1';
if (!process.env.CLIENT_URL && address) process.env.CLIENT_URL = `https://${address}`;

let app;
try {
  require('./config/launch').assertReadyForProduction();
  app = require('./app');
} catch (err) {
  // The showroom still works with its built-in cars. Vercel's log shows what's missing.
  console.error('The API is off:', err.message);
  app = express();
  app.use((req, res) => res.status(503).json({ success: false, message: 'This isn’t available yet. Please call or email us.' }));
}

module.exports = app;
