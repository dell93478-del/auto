const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { generateToken } = require('../utils/generateToken');
const { createAndSendOTP, useCode } = require('./otpService');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });

// Compared against when an email is unknown, so response time doesn't reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', 10);

function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, tokenVersion, ...safeUser } = user;
  return safeUser;
}

// tokenVersion goes up when the password changes, which signs out every older session.
const tokenFor = (user) => generateToken({ id: user.id, role: user.role, v: user.tokenVersion || 0 });

async function findByEmail(email) {
  if (usePrisma) return prisma.users.findUnique({ where: { email } });
  await ensureMemorySeed();
  return memoryStore.users.find((u) => u.email === email) || null;
}

async function registerUser({ name, email, phone, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const taken = () => fail('Account with this email or phone already exists', 409);
  let user;

  if (usePrisma) {
    try {
      user = await prisma.users.create({ data: { name, email, phone, passwordHash } });
    } catch (err) {
      throw err.code === 'P2002' ? taken() : err;
    }
  } else {
    await ensureMemorySeed();
    if (memoryStore.users.some((u) => u.email === email || u.phone === phone)) throw taken();
    user = {
      id: crypto.randomUUID(), name, email, phone, passwordHash, role: 'USER',
      isEmailVerified: false, isPhoneVerified: false, tokenVersion: 0, city: null, createdAt: new Date().toISOString()
    };
    memoryStore.users.push(user);
  }

  // The account exists now, so a mail problem must not look like a failed registration.
  const otp = await createAndSendOTP({ userId: user.id, target: email, channel: 'EMAIL' }).catch((err) => {
    console.error('[Email not sent]', err.message);
    return null;
  });
  return { user: sanitizeUser(user), token: tokenFor(user), otp: { email: otp } };
}

async function loginUser({ email, password }) {
  const user = await findByEmail(email);
  const valid = await bcrypt.compare(password, user ? user.passwordHash : DUMMY_HASH);
  if (!user || !valid) throw fail('Invalid email or password', 401);
  return { user: sanitizeUser(user), token: tokenFor(user) };
}

async function requestReset(email) {
  const user = await findByEmail(email);
  return user ? createAndSendOTP({ userId: user.id, target: email, channel: 'RESET' }) : null;
}

async function resetPassword({ email, code, password }) {
  await useCode({ target: email, channel: 'RESET', code });
  const passwordHash = await bcrypt.hash(password, 10);
  if (usePrisma) {
    // Receiving the code also proves the address is theirs.
    await prisma.users.update({ where: { email }, data: { passwordHash, isEmailVerified: true, tokenVersion: { increment: 1 } } });
  } else {
    const user = await findByEmail(email);
    Object.assign(user, { passwordHash, isEmailVerified: true, tokenVersion: (user.tokenVersion || 0) + 1 });
  }
}

async function deleteAccount(id, password) {
  await ensureMemorySeed();
  const user = usePrisma ? await prisma.users.findUnique({ where: { id } }) : memoryStore.users.find((u) => u.id === id);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) throw fail('That password isn’t right.', 400);
  if (user.role === 'ADMIN') throw fail('The owner account can’t be deleted here.', 403);
  if (usePrisma) {
    await prisma.oTPVerifications.deleteMany({ where: { target: user.email } });
    await prisma.users.delete({ where: { id } }); // bookings, saved cars and codes go with it
  } else {
    for (const table of ['bookings', 'favourites', 'reviews', 'otpVerifications']) memoryStore[table] = memoryStore[table].filter((r) => r.userId !== id);
    memoryStore.users = memoryStore.users.filter((u) => u.id !== id);
  }
}

module.exports = { registerUser, loginUser, sanitizeUser, requestReset, resetPassword, deleteAccount };
