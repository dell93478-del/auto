import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../hooks/useCars';
import FilterPanel from '../components/FilterPanel';
import CarCard from '../components/CarCard';
import Loading from '../components/Loading';

const SORTS = {
  featured: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0),
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  power: (a, b) => (b.specifications?.horsepower || 0) - (a.specifications?.horsepower || 0)
};

export default function Cars() {
  const [params] = useSearchParams();
  const [initial] = useState(() => {
    const keys = ['brand', 'category', 'condition', 'search', 'minYear', 'maxPrice'];
    return Object.fromEntries(keys.map((k) => [k, params.get(k) || '']));
  });
  const { cars, meta, filters, setFilters, loading } = useCars(initial);
  const [sortBy, setSortBy] = useState('featured');
  const [query, setQuery] = useState(initial.search);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) => ((prev.search || '') === query ? prev : { ...prev, search: query }));
    }, 250);
    return () => clearTimeout(timer);
  }, [query, setFilters]);

  const sorted = [...cars].sort(SORTS[sortBy]);
  const firstLoad = loading && cars.length === 0;
  const reset = () => {
    setQuery('');
    setFilters({});
  };

  return (
    <div className="container page">
      <div className="page-head">
        <div>
          <h1>All cars</h1>
          <p className="muted" aria-live="polite">
            {firstLoad ? 'Loading cars' : `${sorted.length} ${sorted.length === 1 ? 'car' : 'cars'} available`}
          </p>
        </div>
        <div className="toolbar">
          <input
            type="search"
            className="input"
            aria-label="Search by make or model"
            placeholder="Search make or model"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select className="input" aria-label="Sort cars" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="featured">Featured first</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
            <option value="power">Most powerful</option>
          </select>
        </div>
      </div>

      <div className="browse">
        <FilterPanel meta={meta} filters={filters} setFilters={setFilters} onReset={() => setQuery('')} />
        {firstLoad ? (
          <Loading label="Loading cars" />
        ) : sorted.length === 0 ? (
          <div className="empty">
            <h2>No cars match those filters</h2>
            <p className="muted">Try a higher price or a different make.</p>
            <button type="button" className="btn btn-primary" onClick={reset}>Clear filters</button>
          </div>
        ) : (
          <div className="grid-cars">
            {sorted.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
