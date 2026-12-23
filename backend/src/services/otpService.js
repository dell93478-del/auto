const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const generateOTP = require('../utils/generateOTP');
const { isDev } = require('../config/security');
const { sendOTPEmail, sendResetEmail } = require('./emailService');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

const fail = (message, statusCode = 400) => Object.assign(new Error(message), { statusCode });
const newest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

// channel: EMAIL verifies an address, RESET allows a new password. A code for one never works for the other.
async function createAndSendOTP({ userId = null, target, channel }) {
  const code = generateOTP(6);
  const codeHash = await bcrypt.hash(code, 8);
  const expiresAt = new Date(Date.now() + Number(process.env.OTP_EXPIRY_MINUTES || 10) * 60 * 1000);

  if (usePrisma) {
    await prisma.oTPVerifications.create({ data: { userId, target, channel, codeHash, expiresAt } });
  } else {
    await ensureMemorySeed();
    memoryStore.otpVerifications.push({
      id: crypto.randomUUID(), userId, target, channel, codeHash,
      expiresAt: expiresAt.toISOString(), verified: false, attempts: 0, createdAt: new Date().toISOString()
    });
  }

  await (channel === 'RESET' ? sendResetEmail : sendOTPEmail)(target, code);
  return { target, channel, expiresAt: expiresAt.toISOString(), ...(isDev() && { demoCode: code }) };
}

// Checks the newest code and uses it up. Throws if it's wrong.
async function useCode({ target, channel, code }) {
  await ensureMemorySeed();
  const record = usePrisma
    ? await prisma.oTPVerifications.findFirst({ where: { target, channel, verified: false }, orderBy: { createdAt: 'desc' } })
    : memoryStore.otpVerifications.filter((r) => r.target === target && r.channel === channel && !r.verified).sort(newest)[0];

  if (!record || new Date(record.expiresAt) < new Date()) throw fail('That code has expired. Ask for a new one.');

  // Count the attempt first, so guessing many codes at once can't get past the limit.
  if (usePrisma) {
    const { count } = await prisma.oTPVerifications.updateMany({
      where: { id: record.id, verified: false, attempts: { lt: 5 } },
      data: { attempts: { increment: 1 } }
    });
    if (!count) throw fail('Too many wrong codes. Ask for a new one.', 429);
  } else {
    if (record.attempts >= 5) throw fail('Too many wrong codes. Ask for a new one.', 429);
    record.attempts += 1;
  }

  if (!(await bcrypt.compare(code, record.codeHash))) throw fail('That code isn’t right. Check it and try again.');

  if (usePrisma) {
    const { count } = await prisma.oTPVerifications.updateMany({ where: { id: record.id, verified: false }, data: { verified: true } });
    if (!count) throw fail('That code has expired. Ask for a new one.');
  } else {
    record.verified = true;
  }
}

async function verifyEmail({ target, code }) {
  await useCode({ target, channel: 'EMAIL', code });
  if (usePrisma) {
    await prisma.users.updateMany({ where: { email: target }, data: { isEmailVerified: true } });
  } else {
    const user = memoryStore.users.find((u) => u.email === target);
    if (user) user.isEmailVerified = true;
  }
  return { verified: true, channel: 'EMAIL', target };
}

module.exports = { createAndSendOTP, useCode, verifyEmail };
