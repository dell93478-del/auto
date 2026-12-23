const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { sendContactEmail } = require('./emailService');
const background = require('../utils/background');

async function create({ name, email, phone, message }) {
  const data = { name, email, phone: phone || null, message };
  if (usePrisma) {
    await prisma.contactMessages.create({ data });
  } else {
    await ensureMemorySeed();
    memoryStore.messages.unshift({ id: crypto.randomUUID(), ...data, handled: false, createdAt: new Date().toISOString() });
  }
  background(sendContactEmail(data));
}

async function list() {
  if (usePrisma) return prisma.contactMessages.findMany({ orderBy: { createdAt: 'desc' }, take: 500 });
  await ensureMemorySeed();
  return memoryStore.messages;
}

async function setHandled(id, handled) {
  if (usePrisma) {
    const { count } = await prisma.contactMessages.updateMany({ where: { id }, data: { handled } });
    return count ? { id, handled } : null;
  }
  const found = memoryStore.messages.find((m) => m.id === id);
  if (found) found.handled = handled;
  return found || null;
}

module.exports = { create, list, setHandled };
