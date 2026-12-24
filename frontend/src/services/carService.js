import api from './api';
import { FALLBACK_CARS, FALLBACK_META } from './fallbackData';

function filterCars(cars, params = {}) {
  let items = [...cars];
  if (params.featured === true || params.featured === "true") items = items.filter(c => c.featured);
  if (params.available === true || params.available === "true") items = items.filter(c => c.available);
  if (params.search) {
    const q = params.search.toLowerCase();
    items = items.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.tagline.toLowerCase().includes(q) ||
      c.brand?.name.toLowerCase().includes(q)
    );
  }
  if (params.brand) items = items.filter((c) => c.brand?.slug === params.brand);
  if (params.category) items = items.filter((c) => c.category?.slug === params.category);
  if (params.condition && params.condition !== 'all') {
    items = items.filter((c) => c.condition.toLowerCase() === params.condition.toLowerCase());
  }
  if (params.minPrice) items = items.filter((c) => c.price >= Number(params.minPrice));
  if (params.maxPrice) items = items.filter((c) => c.price <= Number(params.maxPrice));
  if (params.minYear) items = items.filter((c) => c.year >= Number(params.minYear));
  if (params.maxYear) items = items.filter((c) => c.year <= Number(params.maxYear));
  return items;
}

// The server's last answer is kept in the browser, so the next visit can show cars without waiting.
const KEPT = 'autoverse_cars';
const plain = (params) => !Object.values(params).some(Boolean);

function keptCars() {
  try {
    const cars = JSON.parse(localStorage.getItem(KEPT));
    return Array.isArray(cars) && cars.length ? cars : null;
  } catch {
    return null;
  }
}

function keep(cars) {
  try {
    if (cars.length) localStorage.setItem(KEPT, JSON.stringify(cars));
  } catch {
    // Storage is full or blocked: the site works without it.
  }
}

export const carService = {
  // What can be shown right now, before the server has answered.
  instantCars: (params = {}) => filterCars(keptCars() || FALLBACK_CARS, params),
  instantCar: (idOrSlug) => (keptCars() || FALLBACK_CARS).find((c) => c.id === idOrSlug || c.slug === idOrSlug) || null,
  instantMeta: () => FALLBACK_META,
  async getCars(params = {}) {
    try {
      const { data } = await api.get('/cars', { params });
      if (plain(params)) keep(data.data);
      return data.data;
    } catch {
      return filterCars(FALLBACK_CARS, params);
    }
  },
  async getCarById(idOrSlug) {
    try {
      const { data } = await api.get(`/cars/${idOrSlug}`);
      return data.data;
    } catch {
      return FALLBACK_CARS.find((c) => c.id === idOrSlug || c.slug === idOrSlug) || null;
    }
  },
  async getMeta() {
    try {
      const { data } = await api.get('/cars/meta');
      return data.data;
    } catch {
      return FALLBACK_META;
    }
  }
};
