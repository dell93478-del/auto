const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { business } = require('../config/business');
const { getCarById } = require('./carService');
const { sendBookingEmails } = require('./emailService');
const background = require('../utils/background');

const fail = (message, statusCode) => Object.assign(new Error(message), { statusCode });
const OPEN = ['PENDING', 'CONFIRMED'];
const CAR = { include: { brand: true, images: true } };
const USER = { select: { id: true, name: true, email: true, phone: true, isEmailVerified: true } };

const withoutUser = ({ user, ...booking }) => booking;
const join = async (b) => {
  const u = memoryStore.users.find((x) => x.id === b.userId);
  return { ...b, car: await getCarById(b.carId), user: u && { id: u.id, name: u.name, email: u.email, phone: u.phone, isEmailVerified: u.isEmailVerified } };
};

async function createBooking({ user, carId, bookingType = 'TEST_DRIVE', scheduledDate, showroomCity, selectedColor, notes }) {
  const car = await getCarById(carId);
  if (!car) throw fail('Selected vehicle not found', 404);

  const when = new Date(scheduledDate);
  const slot = { carId: car.id, showroomCity };
  const taken = usePrisma
    ? await prisma.bookings.findFirst({ where: { ...slot, scheduledDate: when, status: { in: OPEN } } })
    : memoryStore.bookings.find((b) => b.carId === car.id && b.showroomCity === showroomCity && new Date(b.scheduledDate).getTime() === when.getTime() && OPEN.includes(b.status));
  const busy = () => fail('That car is already booked at that time. Choose another time.', 409);
  if (taken) throw busy();

  const data = {
    ...slot,
    userId: user.id,
    bookingType,
    status: 'PENDING', // the owner confirms it
    scheduledDate: when,
    selectedColor: selectedColor || car.defaultColor,
    notes: notes || '',
    totalAmount: bookingType === 'PURCHASE_RESERVATION' ? business.deposit : 0
  };
  let booking;
  if (usePrisma) {
    booking = await prisma.bookings.create({ data, include: { car: CAR } }).catch((err) => {
      throw err.code === 'P2002' ? busy() : err; // someone else took it a moment ago
    });
  } else {
    booking = { id: crypto.randomUUID(), ...data, scheduledDate: when.toISOString(), createdAt: new Date().toISOString() };
    memoryStore.bookings.unshift(booking);
    booking = { ...booking, car };
  }
  background(sendBookingEmails(booking, user, true));
  return booking;
}

async function getUserBookings(userId) {
  if (usePrisma) return prisma.bookings.findMany({ where: { userId }, include: { car: CAR }, orderBy: { createdAt: 'desc' } });
  await ensureMemorySeed();
  return (await Promise.all(memoryStore.bookings.filter((b) => b.userId === userId).map(join))).map(withoutUser);
}

async function getAllBookings() {
  if (usePrisma) return prisma.bookings.findMany({ include: { user: USER, car: { select: { id: true, name: true, slug: true, colors: true } } }, orderBy: { scheduledDate: 'desc' }, take: 500 });
  await ensureMemorySeed();
  return (await Promise.all(memoryStore.bookings.map(join))).sort((a, b) => new Date(b.scheduledDate) - new Date(a.scheduledDate));
}

async function updateBookingStatus(id, actor, status) {
  await ensureMemorySeed();
  const existing = usePrisma ? await prisma.bookings.findUnique({ where: { id } }) : memoryStore.bookings.find((b) => b.id === id);
  if (!existing) return null;
  const isAdmin = actor.role === 'ADMIN';
  if (!isAdmin && existing.userId !== actor.id) throw fail('Not authorized to modify this booking', 403);
  if (existing.status === status) return existing;
  if (!OPEN.includes(existing.status)) throw fail('That appointment is already closed.', 409);

  let booking;
  if (usePrisma) {
    booking = await prisma.bookings.update({ where: { id }, data: { status }, include: { car: CAR, user: USER } });
  } else {
    existing.status = status;
    booking = await join(existing);
  }
  if (booking.user) background(sendBookingEmails(booking, booking.user, !isAdmin));
  return isAdmin ? booking : withoutUser(booking);
}

module.exports = { createBooking, getUserBookings, getAllBookings, updateBookingStatus };
