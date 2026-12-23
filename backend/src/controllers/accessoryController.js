const crypto = require('crypto');
const { usePrisma, prisma, memoryStore, ensureMemorySeed } = require('../config/database');
const { successResponse, errorResponse } = require('../utils/responseHandler');

async function getAccessories(req, res, next) {
  try {
    const [category, search] = [req.query.category, req.query.search].map((v) => (typeof v === 'string' ? v : ''));
    let items;
    if (usePrisma && prisma) {
      items = await prisma.accessories.findMany();
    } else {
      await ensureMemorySeed();
      items = [...memoryStore.accessories];
    }

    if (category && category !== 'All') {
      items = items.filter((a) => a.category.toLowerCase() === category.toLowerCase());
    }
    if (search) {
      const q = search.toLowerCase();
      items = items.filter((a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q));
    }

    return successResponse(res, items, 'Accessories retrieved');
  } catch (err) {
    next(err);
  }
}

async function getAccessoryById(req, res, next) {
  try {
    let item;
    if (usePrisma && prisma) {
      item = await prisma.accessories.findFirst({ where: { OR: [{ id: req.params.id }, { slug: req.params.id }] } });
    } else {
      await ensureMemorySeed();
      item = memoryStore.accessories.find((a) => a.id === req.params.id || a.slug === req.params.id);
    }
    if (!item) return errorResponse(res, 'Accessory not found', 404);
    return successResponse(res, item, 'Accessory retrieved');
  } catch (err) {
    next(err);
  }
}

async function createAccessory(req, res, next) {
  try {
    const slug = req.body.slug || req.body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    let item;
    if (usePrisma && prisma) {
      item = await prisma.accessories.create({ data: { ...req.body, slug } });
    } else {
      await ensureMemorySeed();
      item = { id: crypto.randomUUID(), slug, rating: 4.8, stock: 10, ...req.body };
      memoryStore.accessories.push(item);
    }
    return successResponse(res, item, 'Accessory created', 201);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAccessories, getAccessoryById, createAccessory };
