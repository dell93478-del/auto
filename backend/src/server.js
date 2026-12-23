require('dotenv').config();
const app = require('./app');
const { connectDatabase } = require('./config/database');
const { getJwtSecret } = require('./config/security');

const PORT = Number(process.env.PORT || 5000);

async function start() {
  try {
    getJwtSecret(); // refuse to start with a missing or placeholder secret
    const db = await connectDatabase();
    app.listen(PORT, () => {
      console.log(`AUTOVERSE Backend listening on http://localhost:${PORT} [${db.mode}]`);
    });
  } catch (err) {
    console.error('Failed to start AUTOVERSE server:', err);
    process.exit(1);
  }
}

start();
