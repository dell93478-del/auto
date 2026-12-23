require('dotenv').config();
const app = require('./app');
const { connectDatabase } = require('./config/database');
const { assertReadyForProduction } = require('./config/launch');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    assertReadyForProduction();
    const db = await connectDatabase();
    const server = app.listen(PORT, () => {
      console.log(`AUTOVERSE Backend listening on http://localhost:${PORT} [${db.mode}]`);
    });
    // Hosts send SIGTERM before replacing the server: finish what's in progress first.
    process.on('SIGTERM', () => server.close(() => process.exit(0)));
  } catch (err) {
    console.error('Failed to start:', err.message);
    process.exit(1);
  }
}

start();
