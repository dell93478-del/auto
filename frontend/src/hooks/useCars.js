import { useState, useEffect, useCallback, useRef } from 'react';
import { carService } from '../services/carService';

export function useCars(initialFilters = {}) {
  // Shown at once, then replaced by the server's answer.
  const [cars, setCars] = useState(() => carService.instantCars(initialFilters));
  const [meta, setMeta] = useState(carService.instantMeta);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);

  const newest = useRef(0);

  const load = useCallback(async (activeFilters) => {
    const request = (newest.current += 1);
    setLoading(true);
    setCars(carService.instantCars(activeFilters));
    try {
      const [carsData, metaData] = await Promise.all([
        carService.getCars(activeFilters),
        carService.getMeta()
      ]);
      if (request !== newest.current) return; // a later search has started
      setCars(carsData);
      setMeta(metaData);
    } finally {
      if (request === newest.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filters);
  }, [filters, load]);

  return { cars, meta, filters, setFilters, loading, reload: () => load(filters) };
}
