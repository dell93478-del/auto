const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { getCarById } = require('./carService');

async function createBooking({ userId, carId, bookingType = 'TEST_DRIVE', scheduledDate, showroomCity, selectedColor, notes }) {
  const car = await getCarById(carId);
  if (!car) {
    const err = new Error('Selected vehicle not found');
    err.statusCode = 404;
    throw err;
  }

  const totalAmount = bookingType === 'PURCHASE_RESERVATION' ? 2500 : 0;

  if (usePrisma && prisma) {
    return prisma.bookings.create({
      data: {
        userId,
        carId: car.id,
        bookingType,
        status: 'CONFIRMED',
        scheduledDate: new Date(scheduledDate),
        showroomCity,
        selectedColor: selectedColor || car.defaultColor,
        notes,
        totalAmount
      },
      include: { car: { include: { brand: true, images: true } } }
    });
  }

  await ensureMemorySeed();
  const booking = {
    id: crypto.randomUUID(),
    userId,
    carId: car.id,
    bookingType,
    status: 'CONFIRMED',
    scheduledDate: new Date(scheduledDate).toISOString(),
    showroomCity,
    selectedColor: selectedColor || car.defaultColor,
    notes: notes || '',
    totalAmount,
    createdAt: new Date().toISOString(),
    car
  };
  memoryStore.bookings.unshift(booking);
  return booking;
}

async function getUserBookings(userId) {
  if (usePrisma && prisma) {
    return prisma.bookings.findMany({
      where: { userId },
      include: { car: { include: { brand: true, images: true } } },
      orderBy: { createdAt: 'desc' }
    });
  }

  await ensureMemorySeed();
  return Promise.all(
    memoryStore.bookings
      .filter((b) => b.userId === userId)
      .map(async (b) => ({ ...b, car: b.car || (await getCarById(b.carId)) }))
  );
}

async function updateBookingStatus(id, userId, status, isAdmin = false) {
  if (usePrisma && prisma) {
    const existing = await prisma.bookings.findUnique({ where: { id } });
    if (!existing) return null;
    if (!isAdmin && existing.userId !== userId) {
      const err = new Error('Not authorized to modify this booking');
      err.statusCode = 403;
      throw err;
    }
    return prisma.bookings.update({ where: { id }, data: { status } });
  }

  await ensureMemorySeed();
  const booking = memoryStore.bookings.find((b) => b.id === id);
  if (!booking) return null;
  if (!isAdmin && booking.userId !== userId) {
    const err = new Error('Not authorized to modify this booking');
    err.statusCode = 403;
    throw err;
  }
  booking.status = status;
  return booking;
}

module.exports = { createBooking, getUserBookings, updateBookingStatus };
