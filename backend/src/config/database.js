const { PrismaClient } = require('@prisma/client');
const { isDev } = require('./security');
const {
  brandsSeed,
  categoriesSeed,
  carsSeed,
  accessoriesSeed,
  createSeedUsers
} = require('../../prisma/seed');

let prisma = null;
const usePrisma = process.env.USE_PRISMA === 'true';

if (usePrisma) {
  prisma = new PrismaClient();
}

// In-memory relational store mirroring the 13 Prisma PostgreSQL tables
// so local runs and automated tests work cleanly even without a live Postgres daemon.
const memoryStore = {
  initialized: false,
  users: [],
  brands: [],
  categories: [],
  cars: [],
  accessories: [],
  bookings: [],
  favourites: [],
  reviews: [],
  payments: [],
  otpVerifications: [],
  messages: []
};

async function ensureMemorySeed() {
  if (usePrisma || memoryStore.initialized) return;
  memoryStore.users = await createSeedUsers();
  memoryStore.brands = JSON.parse(JSON.stringify(brandsSeed));
  memoryStore.categories = JSON.parse(JSON.stringify(categoriesSeed));
  memoryStore.cars = JSON.parse(JSON.stringify(carsSeed));
  memoryStore.accessories = JSON.parse(JSON.stringify(accessoriesSeed));
  memoryStore.bookings = [
    {
      id: 'booking-seed-1',
      userId: 'user-demo-1',
      carId: 'car-porsche-911',
      bookingType: 'TEST_DRIVE',
      status: 'CONFIRMED',
      scheduledDate: new Date(Date.now() + 86400000 * 3).toISOString(),
      showroomCity: 'San Francisco Flagship',
      selectedColor: '#C8102E',
      notes: 'Requesting Sport Chrono briefing',
      totalAmount: 0,
      createdAt: new Date().toISOString()
    }
  ];
  memoryStore.favourites = [
    { id: 'fav-seed-1', userId: 'user-demo-1', carId: 'car-porsche-911', createdAt: new Date().toISOString() },
    { id: 'fav-seed-2', userId: 'user-demo-1', carId: 'car-bmw-m5', createdAt: new Date().toISOString() }
  ];
  memoryStore.reviews = [
    {
      id: 'rev-seed-1',
      userId: 'user-demo-1',
      carId: 'car-porsche-911',
      rating: 5,
      title: 'Unmatched Steering Precision',
      comment: 'Took the 911 Carrera through the coastal showroom route — extraordinary balance.',
      createdAt: new Date().toISOString()
    }
  ];
  memoryStore.payments = [];
  memoryStore.otpVerifications = [];
  memoryStore.initialized = true;
}

async function connectDatabase() {
  if (usePrisma && prisma) {
    await prisma.$connect();
    return { mode: 'postgresql-prisma' };
  }
  if (!isDev()) throw new Error('USE_PRISMA=true is required on a live site: without the database, bookings are lost at every restart.');
  await ensureMemorySeed();
  return { mode: 'in-memory-fallback' };
}

module.exports = {
  prisma,
  usePrisma,
  memoryStore,
  ensureMemorySeed,
  connectDatabase
};
