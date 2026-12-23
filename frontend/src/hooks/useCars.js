import { useState, useEffect, useCallback } from 'react';
import { carService } from '../services/carService';

export function useCars(initialFilters = {}) {
  const [cars, setCars] = useState([]);
  const [meta, setMeta] = useState({ brands: [], categories: [] });
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (activeFilters) => {
    setLoading(true);
    try {
      const [carsData, metaData] = await Promise.all([
        carService.getCars(activeFilters),
        carService.getMeta()
      ]);
      setCars(carsData);
      setMeta(metaData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filters);
  }, [filters, load]);

  return { cars, meta, filters, setFilters, loading, reload: () => load(filters) };
}
