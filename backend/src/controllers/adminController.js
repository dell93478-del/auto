const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { successResponse } = require('../utils/responseHandler');

async function getOverviewStats(req, res, next) {
  try {
    if (usePrisma && prisma) {
      const [users, cars, bookings, accessories] = await Promise.all([
        prisma.users.count(),
        prisma.cars.count(),
        prisma.bookings.count(),
        prisma.accessories.count()
      ]);
      return successResponse(res, { users, cars, bookings, accessories }, 'Admin stats retrieved');
    }

    await ensureMemorySeed();
    return successResponse(res, {
      users: memoryStore.users.length,
      cars: memoryStore.cars.length,
      bookings: memoryStore.bookings.length,
      accessories: memoryStore.accessories.length
    }, 'Admin stats retrieved');
  } catch (err) {
    next(err);
  }
}

async function listAllBookings(req, res, next) {
  try {
    if (usePrisma && prisma) {
      const bookings = await prisma.bookings.findMany({
        include: { user: { select: { id: true, name: true, email: true, phone: true } }, car: true },
        orderBy: { createdAt: 'desc' }
      });
      return successResponse(res, bookings, 'All bookings retrieved');
    }
    await ensureMemorySeed();
    return successResponse(res, memoryStore.bookings, 'All bookings retrieved');
  } catch (err) {
    next(err);
  }
}

module.exports = { getOverviewStats, listAllBookings };
