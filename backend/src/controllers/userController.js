const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { successResponse } = require('../utils/responseHandler');
const { sanitizeUser } = require('../services/authService');

async function getProfile(req, res) {
  return successResponse(res, req.user, 'Profile retrieved');
}

async function updateProfile(req, res, next) {
  try {
    const { name, city, avatarUrl } = req.body;
    let updated;
    if (usePrisma && prisma) {
      const saved = await prisma.users.update({
        where: { id: req.user.id },
        data: { ...(name && { name }), ...(city && { city }), ...(avatarUrl && { avatarUrl }) }
      });
      updated = sanitizeUser(saved);
    } else {
      await ensureMemorySeed();
      const user = memoryStore.users.find((u) => u.id === req.user.id);
      if (user) {
        if (name) user.name = name;
        if (city) user.city = city;
        if (avatarUrl) user.avatarUrl = avatarUrl;
        const { passwordHash, ...safe } = user;
        updated = safe;
      }
    }
    return successResponse(res, updated, 'Profile updated');
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile };
