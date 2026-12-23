import { useEffect, useState } from 'react';

// Cars shown as pictures rendered with real light (Blender Cycles), one for every step of the turn.
// The pictures come from D:/Downloads/AUTOVERSE-render; see its README.
const LEATHERS = [
  { id: 'cognac', label: 'Cognac', hex: '#6B4028' },
  { id: 'obsidian', label: 'Charcoal', hex: '#1C1E25' },
  { id: 'ivory', label: 'Ivory', hex: '#DDD4C6' },
  { id: 'bordeaux', label: 'Bordeaux', hex: '#5E1B24' }
];
const DRIVER = { id: 'driver', label: 'Driver’s seat', yaw: 0, pitch: -8 };
const SEATS = [DRIVER, { id: 'middle', label: 'Seats', yaw: 180, pitch: -14 }];

// paintedRoof: the roof has the body color unless another roof is chosen.
const RENDERED = {
  'aston-martin-db12-volante': { folder: 'aston-db11', leathers: LEATHERS, seats: SEATS, calipers: '#A11217', note: 'Pictures show the Aston Martin DB11 coupe, a close relative.' },
  'bmw-m5-competition': { folder: 'bmw-m5', leathers: LEATHERS, seats: SEATS, paintedRoof: true },
  'porsche-911-carrera': { folder: 'porsche-911', leathers: [], seats: [], calipers: '#E8B400', paintedRoof: true },
  // This model has no seats, so only the view forward is offered.
  'audi-rs-etron-gt': { folder: 'audi-etron-gt', leathers: [], seats: [{ ...DRIVER, reach: 75 }], calipers: '#B80D12', paintedRoof: true },
  'cadillac-escalade-v-series': { folder: 'cadillac-escalade', leathers: LEATHERS, seats: SEATS, paintedRoof: true }
};
const FULL_TURN = 12; // pictures with every finish needed before a car switches from live 3D

let index;
const loadIndex = () => {
  index = index || fetch('/renders/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));
  return index;
};

// The rendered pictures for a car: undefined while checking, null if there are none (yet).
export function useRendered(car) {
  const slug = car?.slug;
  const [found, setFound] = useState({});
  useEffect(() => {
    let live = true;
    loadIndex().then((all) => {
      if (!live) return;
      const set = RENDERED[slug];
      const have = set && all[set.folder];
      const ready = have && (have.full >= FULL_TURN || slug === 'aston-martin-db12-volante');
      setFound({ slug, set: ready ? { ...set, base: `/renders/${set.folder}`, cabin: have.cabin } : null });
    });
    return () => { live = false; };
  }, [slug]);
  return found.slug === slug ? found.set : undefined;
}
