const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');

function hydrateCar(car, brands, categories) {
  const brand = brands.find((b) => b.id === car.brandId) || null;
  const category = categories.find((c) => c.id === car.categoryId) || null;
  return { ...car, brand, category };
}

async function listCars(filters = {}) {
  const { search, brand, category, condition, minPrice, maxPrice, minYear, maxYear, fuelType, available, featured } = filters;

  if (usePrisma && prisma) {
    const where = {};
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { tagline: { contains: search, mode: 'insensitive' } }
      ];
    }
    if (condition && condition !== 'all') where.condition = condition;
    if (fuelType) where.fuelType = { contains: fuelType, mode: 'insensitive' };
    if (available === 'true') where.available = true;
    if (featured === 'true') where.featured = true;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = Number(minPrice);
      if (maxPrice) where.price.lte = Number(maxPrice);
    }
    if (minYear || maxYear) {
      where.year = {};
      if (minYear) where.year.gte = Number(minYear);
      if (maxYear) where.year.lte = Number(maxYear);
    }
    if (brand) where.brand = { slug: brand };
    if (category) where.category = { slug: category };

    return prisma.cars.findMany({
      where,
      include: { brand: true, category: true, images: true, models3D: true, specifications: true },
      orderBy: [{ featured: 'desc' }, { createdAt: 'asc' }]
    });
  }

  await ensureMemorySeed();
  let items = memoryStore.cars.map((c) => hydrateCar(c, memoryStore.brands, memoryStore.categories));

  if (search) {
    const q = search.toLowerCase();
    items = items.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.tagline.toLowerCase().includes(q) ||
      (c.brand && c.brand.name.toLowerCase().includes(q)) ||
      (c.category && c.category.name.toLowerCase().includes(q))
    );
  }
  if (brand) {
    const b = brand.toLowerCase();
    items = items.filter((c) => c.brand && (c.brand.slug === b || c.brand.name.toLowerCase() === b));
  }
  if (category) {
    const cat = category.toLowerCase();
    items = items.filter((c) => c.category && (c.category.slug === cat || c.category.name.toLowerCase() === cat));
  }
  if (condition && condition.toLowerCase() !== 'all') {
    items = items.filter((c) => c.condition.toLowerCase() === condition.toLowerCase());
  }
  if (fuelType) {
    items = items.filter((c) => c.fuelType.toLowerCase().includes(fuelType.toLowerCase()));
  }
  if (available === 'true') items = items.filter((c) => c.available);
  if (featured === 'true') items = items.filter((c) => c.featured);
  if (minPrice) items = items.filter((c) => c.price >= Number(minPrice));
  if (maxPrice) items = items.filter((c) => c.price <= Number(maxPrice));
  if (minYear) items = items.filter((c) => c.year >= Number(minYear));
  if (maxYear) items = items.filter((c) => c.year <= Number(maxYear));

  return items;
}

async function getCarById(idOrSlug) {
  if (usePrisma && prisma) {
    return prisma.cars.findFirst({
      where: { OR: [{ id: idOrSlug }, { slug: idOrSlug }] },
      include: { brand: true, category: true, images: true, models3D: true, specifications: true, reviews: { select: { id: true, rating: true, title: true, comment: true, createdAt: true } } }
    });
  }
  await ensureMemorySeed();
  const car = memoryStore.cars.find((c) => c.id === idOrSlug || c.slug === idOrSlug);
  if (!car) return null;
  const hydrated = hydrateCar(car, memoryStore.brands, memoryStore.categories);
  hydrated.reviews = memoryStore.reviews.filter((r) => r.carId === car.id);
  return hydrated;
}

async function createCar(payload) {
  const slug = payload.slug || payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  if (usePrisma && prisma) {
    return prisma.cars.create({
      data: {
        ...payload,
        slug,
        colors: payload.colors || [{ name: 'Obsidian', hex: '#11141B', finish: 'Metallic' }]
      },
      include: { brand: true, category: true, images: true, models3D: true, specifications: true }
    });
  }
  await ensureMemorySeed();
  const newCar = {
    id: crypto.randomUUID(),
    slug,
    condition: 'New',
    tagline: payload.tagline || 'Bespoke performance vehicle',
    description: payload.description || '',
    mileage: payload.mileage || '0 mi',
    available: true,
    featured: Boolean(payload.featured),
    rating: 4.9,
    reviewCount: 0,
    defaultColor: '#11141B',
    colors: payload.colors || [{ name: 'Obsidian', hex: '#11141B', finish: 'Metallic' }],
    images: payload.images || [{ id: crypto.randomUUID(), url: '/images/cars/bmw-m5.jpg', angle: 'exterior', isPrimary: true }],
    models3D: payload.models3D || [{ id: crypto.randomUUID(), exteriorGlbUrl: '/models/cars/bmw-m5.glb', defaultLighting: 'studio-dark', bodyStyle: 'coupe', hotspots: [] }],
    specifications: payload.specifications || { engine: 'Twin-Turbo V8', horsepower: 550, torque: '700 Nm', zeroToSixty: '3.4 sec', topSpeed: '300 km/h', drivetrain: 'AWD', seating: 4, rangeOrMpg: '11.2 L/100km' },
    ...payload
  };
  memoryStore.cars.push(newCar);
  return hydrateCar(newCar, memoryStore.brands, memoryStore.categories);
}

async function updateCar(id, payload) {
  if (usePrisma && prisma) {
    if (!(await prisma.cars.findUnique({ where: { id } }))) return null;
    return prisma.cars.update({ where: { id }, data: payload });
  }
  await ensureMemorySeed();
  const idx = memoryStore.cars.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  memoryStore.cars[idx] = { ...memoryStore.cars[idx], ...payload };
  return hydrateCar(memoryStore.cars[idx], memoryStore.brands, memoryStore.categories);
}

async function deleteCar(id) {
  if (usePrisma && prisma) {
    return prisma.cars.delete({ where: { id } });
  }
  await ensureMemorySeed();
  const idx = memoryStore.cars.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  const [removed] = memoryStore.cars.splice(idx, 1);
  return removed;
}

async function listBrandsAndCategories() {
  if (usePrisma && prisma) {
    const [brands, categories] = await Promise.all([prisma.brands.findMany(), prisma.categories.findMany()]);
    return { brands, categories };
  }
  await ensureMemorySeed();
  return { brands: memoryStore.brands, categories: memoryStore.categories };
}

module.exports = { listCars, getCarById, createCar, updateCar, deleteCar, listBrandsAndCategories };
