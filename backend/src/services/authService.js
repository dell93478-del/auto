const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { generateToken } = require('../utils/generateToken');
const { createAndSendOTP } = require('./otpService');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

// Compared against when an email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}

async function registerUser({ name, email, phone, password }) {
  const passwordHash = await bcrypt.hash(password, 10);

  let createdUser;
  if (usePrisma && prisma) {
    const existing = await prisma.users.findFirst({
      where: { OR: [{ email }, { phone }] }
    });
    if (existing) {
      const err = new Error('Account with this email or phone already exists');
      err.statusCode = 409;
      throw err;
    }
    createdUser = await prisma.users.create({
      data: { name, email, phone, passwordHash, role: 'USER' }
    });
  } else {
    await ensureMemorySeed();
    const existing = memoryStore.users.find((u) => u.email === email || u.phone === phone);
    if (existing) {
      const err = new Error('Account with this email or phone already exists');
      err.statusCode = 409;
      throw err;
    }
    createdUser = {
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      passwordHash,
      role: 'USER',
      isEmailVerified: false,
      isPhoneVerified: false,
      city: 'San Francisco, US',
      createdAt: new Date().toISOString()
    };
    memoryStore.users.push(createdUser);
  }

  const emailOtp = await createAndSendOTP({ userId: createdUser.id, target: email, channel: 'EMAIL' });
  const phoneOtp = await createAndSendOTP({ userId: createdUser.id, target: phone, channel: 'PHONE' });

  const token = generateToken({ id: createdUser.id, email: createdUser.email, role: createdUser.role });
  return {
    user: sanitizeUser(createdUser),
    token,
    otp: { email: emailOtp, phone: phoneOtp }
  };
}

async function loginUser({ email, password }) {
  let user;
  if (usePrisma && prisma) {
    user = await prisma.users.findUnique({ where: { email } });
  } else {
    await ensureMemorySeed();
    user = memoryStore.users.find((u) => u.email === email);
  }

  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !valid) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  return { user: sanitizeUser(user), token };
}

module.exports = { registerUser, loginUser, sanitizeUser };
