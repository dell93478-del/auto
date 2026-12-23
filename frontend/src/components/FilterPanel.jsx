import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { money } from '../config/site';

const MAX = 300000;
const CONDITIONS = [
  { label: 'All', value: '' },
  { label: 'New', value: 'New' },
  { label: 'Pre-owned', value: 'Used' }
];

export default function FilterPanel({ meta, filters, setFilters, onReset }) {
  const [open, setOpen] = useState(false);
  const update = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));
  const active = ['condition', 'brand', 'category', 'maxPrice', 'available'].filter((k) => filters[k]).length;

  return (
    <aside className={`filters ${open ? 'is-open' : ''}`} aria-label="Filters">
      <button type="button" className="filters-toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>Filters{active ? ` (${active})` : ''}</span>
        <SlidersHorizontal size={18} />
      </button>

      <div className="filters-body">
        <fieldset>
          <legend>Condition</legend>
          <div className="chips">
            {CONDITIONS.map((c) => (
              <button
                type="button"
                key={c.label}
                className="chip"
                aria-pressed={(filters.condition || '') === c.value}
                onClick={() => update('condition', c.value)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="field">
          <label htmlFor="f-brand">Make</label>
          <select id="f-brand" className="input" value={filters.brand || ''} onChange={(e) => update('brand', e.target.value)}>
            <option value="">All makes</option>
            {(meta.brands || []).map((b) => (
              <option key={b.slug} value={b.slug}>{b.name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <label htmlFor="f-cat">Body style</label>
          <select id="f-cat" className="input" value={filters.category || ''} onChange={(e) => update('category', e.target.value)}>
            <option value="">All body styles</option>
            {(meta.categories || []).map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="field">
          <div className="filter-line">
            <label htmlFor="f-price" className="small" style={{ fontWeight: 560 }}>Maximum price</label>
            <span className="small num">{filters.maxPrice ? money(filters.maxPrice) : 'Any'}</span>
          </div>
          <input
            id="f-price"
            type="range"
            min={80000}
            max={MAX}
            step={10000}
            value={filters.maxPrice || MAX}
            onChange={(e) => update('maxPrice', Number(e.target.value) >= MAX ? '' : e.target.value)}
          />
        </div>

        <label className="check">
          <input
            type="checkbox"
            checked={filters.available === 'true'}
            onChange={(e) => update('available', e.target.checked ? 'true' : '')}
          />
          In stock only
        </label>

        <div>
          <button
            type="button"
            className="link small"
            onClick={() => {
              onReset?.();
              setFilters({});
            }}
          >
            Clear filters
          </button>
        </div>
      </div>
    </aside>
  );
}
