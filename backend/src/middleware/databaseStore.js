const crypto = require('crypto');
const { prisma } = require('../config/database');
const { getJwtSecret } = require('../config/security');

// Keeps express-rate-limit's counts in the database, so the limits hold when several servers share the work.
// Addresses are stored scrambled, never as they are.
class DatabaseStore {
  constructor(name) {
    this.name = name;
  }

  init({ windowMs }) {
    this.windowMs = windowMs;
  }

  id(key) {
    return `${this.name}:${crypto.createHmac('sha256', getJwtSecret()).update(key).digest('base64url')}`;
  }

  async increment(key) {
    const now = new Date();
    const resetAt = new Date(now.getTime() + this.windowMs);
    // One statement, so attempts made at the same moment are all counted.
    const [row] = await prisma.$queryRaw`
      INSERT INTO "RateLimits" ("key", "hits", "resetAt") VALUES (${this.id(key)}, 1, ${resetAt})
      ON CONFLICT ("key") DO UPDATE SET
        "hits" = CASE WHEN "RateLimits"."resetAt" <= ${now} THEN 1 ELSE "RateLimits"."hits" + 1 END,
        "resetAt" = CASE WHEN "RateLimits"."resetAt" <= ${now} THEN ${resetAt} ELSE "RateLimits"."resetAt" END
      RETURNING "hits", "resetAt"`;
    // Now and then, clear out counts that have ended.
    if (Math.random() < 0.02) await prisma.rateLimits.deleteMany({ where: { resetAt: { lt: now } } });
    return { totalHits: row.hits, resetTime: row.resetAt };
  }

  async decrement(key) {
    await prisma.rateLimits.updateMany({ where: { key: this.id(key), hits: { gt: 0 } }, data: { hits: { decrement: 1 } } });
  }

  async resetKey(key) {
    await prisma.rateLimits.deleteMany({ where: { key: this.id(key) } });
  }
}

module.exports = DatabaseStore;
