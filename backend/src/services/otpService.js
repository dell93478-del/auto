const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const generateOTP = require('../utils/generateOTP');
const { isDev } = require('../config/security');
const { sendOTPEmail } = require('./emailService');
const { sendOTPSMS } = require('./smsService');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

async function createAndSendOTP({ userId = null, target, channel }) {
  const code = generateOTP(6);
  const codeHash = await bcrypt.hash(code, 8);
  const expiryMinutes = Number(process.env.OTP_EXPIRY_MINUTES || 10);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  if (usePrisma && prisma) {
    await prisma.oTPVerifications.create({
      data: { userId, target, channel, codeHash, expiresAt }
    });
  } else {
    await ensureMemorySeed();
    memoryStore.otpVerifications.push({
      id: crypto.randomUUID(),
      userId,
      target,
      channel,
      codeHash,
      expiresAt: expiresAt.toISOString(),
      verified: false,
      attempts: 0,
      createdAt: new Date().toISOString()
    });
  }

  if (channel === 'EMAIL') {
    await sendOTPEmail(target, code);
  } else {
    await sendOTPSMS(target, code);
  }

  const response = {
    target,
    channel,
    expiresAt: expiresAt.toISOString()
  };
  if (isDev()) {
    response.demoCode = code;
  }
  return response;
}

async function verifyOTPCode({ target, channel, code }) {
  let record = null;

  if (usePrisma && prisma) {
    record = await prisma.oTPVerifications.findFirst({
      where: { target, channel, verified: false },
      orderBy: { createdAt: 'desc' }
    });
  } else {
    await ensureMemorySeed();
    const matches = memoryStore.otpVerifications
      .filter((r) => r.target === target && r.channel === channel && !r.verified)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    record = matches[0] || null;
  }

  if (!record) {
    const err = new Error('No pending OTP found for this target');
    err.statusCode = 400;
    throw err;
  }

  if (new Date(record.expiresAt) < new Date()) {
    const err = new Error('OTP code has expired');
    err.statusCode = 400;
    throw err;
  }

  if (record.attempts >= 5) {
    const err = new Error('Maximum OTP verification attempts exceeded');
    err.statusCode = 429;
    throw err;
  }

  const isMatch = await bcrypt.compare(code, record.codeHash);
  if (!isMatch) {
    if (usePrisma && prisma) {
      await prisma.oTPVerifications.update({
        where: { id: record.id },
        data: { attempts: record.attempts + 1 }
      });
    } else {
      record.attempts += 1;
    }
    const err = new Error('Invalid OTP code');
    err.statusCode = 400;
    throw err;
  }

  let updatedUser = null;
  if (usePrisma && prisma) {
    await prisma.oTPVerifications.update({
      where: { id: record.id },
      data: { verified: true }
    });
    const whereUser = channel === 'EMAIL' ? { email: target } : { phone: target };
    const field = channel === 'EMAIL' ? { isEmailVerified: true } : { isPhoneVerified: true };
    updatedUser = await prisma.users.updateMany({ where: whereUser, data: field });
  } else {
    record.verified = true;
    const user = memoryStore.users.find((u) =>
      channel === 'EMAIL' ? u.email === target : u.phone === target
    );
    if (user) {
      if (channel === 'EMAIL') user.isEmailVerified = true;
      else user.isPhoneVerified = true;
      const { passwordHash, ...safe } = user;
      updatedUser = safe;
    }
  }

  return { verified: true, channel, target, user: updatedUser };
}

module.exports = { createAndSendOTP, verifyOTPCode };
