import api from './api';
import { FALLBACK_ACCESSORIES } from './fallbackData';

export const accessoryService = {
  async getAccessories(params = {}) {
    try {
      const { data } = await api.get('/accessories', { params });
      return data.data;
    } catch {
      let items = [...FALLBACK_ACCESSORIES];
      if (params.category && params.category !== 'All') {
        items = items.filter((a) => a.category.toLowerCase() === params.category.toLowerCase());
      }
      if (params.search) {
        const q = params.search.toLowerCase();
        items = items.filter((a) => a.name.toLowerCase().includes(q));
      }
      return items;
    }
  }
};
