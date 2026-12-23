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
  'aston-martin-db12-volante': { folder: 'aston-db11',
    credit: { by: 'Hari31', license: 'CC BY 4.0', source: 'https://sketchfab.com/3d-models/2017-aston-martin-db11-52l-twin-turbo-v12-936854ba7dde46f09a47d355d433808c' },
    leathers: LEATHERS, seats: SEATS, calipers: '#A11217', note: 'Pictures show the Aston Martin DB11 coupe, a close relative.' },
  'bmw-m5-competition': { folder: 'bmw-m5',
    credit: { by: 'Outlaw Games', license: 'CC BY-NC 4.0', source: 'https://sketchfab.com/3d-models/2018-bmw-m5-30fa0c4408bc43be8c3a67c51fcc6184' },
    leathers: LEATHERS, seats: SEATS, paintedRoof: true },
  'porsche-911-carrera': { folder: 'porsche-911',
    credit: { by: 'Karol Miklas', license: 'CC BY-SA 4.0', source: 'https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf' },
    leathers: [], seats: [], calipers: '#E8B400', paintedRoof: true },
  // This model has no seats, so only the view forward is offered.
  'audi-rs-etron-gt': { folder: 'audi-etron-gt',
    credit: { by: 'gbarzu', license: 'CC BY 4.0', source: 'https://sketchfab.com/3d-models/audi-e-tron-gt-made-with-blender-a48a8c4ac4474c47b8ddf5bba754db40' },
    leathers: [], seats: [{ ...DRIVER, reach: 75 }], calipers: '#B80D12', paintedRoof: true },
  'cadillac-escalade-v-series': { folder: 'cadillac-escalade',
    credit: { by: 'David_Holiday', license: 'CC BY 4.0', source: 'https://sketchfab.com/3d-models/2021-cadillac-escalade-8330bdf5cbaf4e25a9031990ca8621de' },
    leathers: LEATHERS, seats: SEATS, paintedRoof: true },
  'mercedes-e-class-cabriolet': { folder: 'mercedes-e-class',
    credit: { by: 'Peter_D', license: 'CC BY 4.0', source: 'https://sketchfab.com/3d-models/mercedes-e-class-w212-119c5e10733142b197aa53b86f6aeb04' },
    leathers: LEATHERS, seats: SEATS, paintedRoof: true, note: 'Pictures show an earlier E-Class sedan (W212). The car for sale is a convertible.' }
};
// The site uses live 3D. To go back to the rendered pictures: set this to true, and copy the folder
// D:/Downloads/AUTOVERSE-render/site-pictures to frontend/public/renders.
const USE_RENDERED = false;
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
    if (!USE_RENDERED) return undefined;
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
  if (!USE_RENDERED) return null;
  return found.slug === slug ? found.set : undefined;
}

// Cars whose interior pictures are ready.
export function useReadyCabins() {
  const [slugs, setSlugs] = useState([]);
  useEffect(() => {
    if (!USE_RENDERED) return undefined;
    let live = true;
    loadIndex().then((all) => live && setSlugs(Object.keys(RENDERED).filter((k) => all[RENDERED[k].folder]?.cabin)));
    return () => { live = false; };
  }, []);
  return slugs;
}
