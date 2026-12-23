const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { getCarById } = require('../services/carService');
const { successResponse } = require('../utils/responseHandler');

async function getFavourites(req, res, next) {
  try {
    if (usePrisma && prisma) {
      const favs = await prisma.favourites.findMany({
        where: { userId: req.user.id },
        include: { car: { include: { brand: true, images: true, specifications: true } } }
      });
      return successResponse(res, favs, 'Favourites retrieved');
    }

    await ensureMemorySeed();
    const userFavs = await Promise.all(
      memoryStore.favourites
        .filter((f) => f.userId === req.user.id)
        .map(async (f) => ({ ...f, car: await getCarById(f.carId) }))
    );
    return successResponse(res, userFavs, 'Favourites retrieved');
  } catch (err) {
    next(err);
  }
}

async function toggleFavourite(req, res, next) {
  try {
    const { carId } = req.body;
    if (usePrisma && prisma) {
      const existing = await prisma.favourites.findUnique({
        where: { userId_carId: { userId: req.user.id, carId } }
      });
      if (existing) {
        await prisma.favourites.delete({ where: { id: existing.id } });
        return successResponse(res, { favourited: false, carId }, 'Removed from favourites');
      }
      await prisma.favourites.create({ data: { userId: req.user.id, carId } });
      return successResponse(res, { favourited: true, carId }, 'Added to favourites', 201);
    }

    await ensureMemorySeed();
    const idx = memoryStore.favourites.findIndex((f) => f.userId === req.user.id && f.carId === carId);
    if (idx !== -1) {
      memoryStore.favourites.splice(idx, 1);
      return successResponse(res, { favourited: false, carId }, 'Removed from favourites');
    }
    memoryStore.favourites.push({
      id: crypto.randomUUID(),
      userId: req.user.id,
      carId,
      createdAt: new Date().toISOString()
    });
    return successResponse(res, { favourited: true, carId }, 'Added to favourites', 201);
  } catch (err) {
    next(err);
  }
}

module.exports = { getFavourites, toggleFavourite };
