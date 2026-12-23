import api from './api';
import { FALLBACK_CARS, FALLBACK_META } from './fallbackData';

function filterFallbackCars(params = {}) {
  let items = [...FALLBACK_CARS];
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

export const carService = {
  async getCars(params = {}) {
    try {
      const { data } = await api.get('/cars', { params });
      return data.data;
    } catch {
      return filterFallbackCars(params);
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
