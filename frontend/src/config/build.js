// Everything a visitor can choose in the customizing studio.
// PRICES AND POWER FIGURES ARE PLACEHOLDERS: replace them with your workshop's own before launch.

export const PAINT_FINISHES = [
  { id: 'Metallic', label: 'Metallic', metalness: 0.55, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.025, envMapIntensity: 1.05, iridescence: 0 },
  { id: 'Gloss', label: 'Gloss', metalness: 0, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.025, envMapIntensity: 1, iridescence: 0 },
  { id: 'Pearl', label: 'Pearl', metalness: 0.28, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.025, envMapIntensity: 1.05, iridescence: 0.22 },
  { id: 'Matte', label: 'Matte', metalness: 0.3, roughness: 0.58, clearcoat: 0.12, clearcoatRoughness: 0.55, envMapIntensity: 0.9, iridescence: 0 },
  { id: 'Solid', label: 'Solid', metalness: 0, roughness: 0.46, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1, iridescence: 0 }
];

export const WHEEL_FINISHES = [
  { id: 'alloy-silver', label: 'Silver', hex: '#D6DCE5', metalness: 0.94, roughness: 0.16, price: 0 },
  { id: 'satin-gold', label: 'Gold', hex: '#C8A979', metalness: 0.9, roughness: 0.24, price: 1800 },
  { id: 'gunmetal', label: 'Gunmetal', hex: '#59606D', metalness: 0.92, roughness: 0.22, price: 1200 },
  { id: 'obsidian', label: 'Black', hex: '#1F2229', metalness: 0.84, roughness: 0.32, price: 1200 },
  { id: 'bronze', label: 'Bronze', hex: '#7A5232', metalness: 0.9, roughness: 0.3, price: 1800 },
  { id: 'race-white', label: 'White', hex: '#E9ECEE', metalness: 0.05, roughness: 0.35, price: 1500 }
];

export const CALIPERS = [
  { id: 'standard', label: 'Standard', hex: null, swatch: '#8b9296', price: 0 },
  { id: 'red', label: 'Red', hex: '#b80d12', price: 650 },
  { id: 'yellow', label: 'Yellow', hex: '#e8b400', price: 650 },
  { id: 'blue', label: 'Blue', hex: '#1450c4', price: 650 },
  { id: 'black', label: 'Black', hex: '#0c0d0f', price: 650 }
];

export const FRONT_LIGHTS = [
  { id: 'white', label: 'White LED', note: 'Factory light', beam: '#eaf1ff', lens: null, price: 0 },
  { id: 'ice', label: 'Ice blue', note: 'Cool blue-white', beam: '#5fa8ff', lens: '#8fc0ff', price: 900 },
  { id: 'yellow', label: 'Racing yellow', note: 'Endurance-race style', beam: '#ffc21a', lens: '#ffd23c', price: 900 },
  { id: 'smoked', label: 'Smoked', note: 'Dark lenses, white light', beam: '#dfe8ff', lens: '#050607', dark: true, price: 1200 }
];

export const REAR_LIGHTS = [
  { id: 'red', label: 'Classic red', note: 'Factory light', lens: null, glow: '#ff0a08', power: 1.1, price: 0 },
  { id: 'smoked', label: 'Smoked', note: 'Near-black until lit', lens: '#140203', glow: '#e00505', power: 0.75, price: 850 },
  { id: 'bright', label: 'Bright LED', note: 'Vivid, full-width glow', lens: '#7a0205', glow: '#ff0a05', power: 2.3, price: 1100 }
];

export const ROOFS = [
  { id: 'standard', label: 'Standard', note: 'As it left the factory', hex: null, swatch: '#8b9296', price: 0 },
  { id: 'black', label: 'Gloss black', note: 'Two-tone contrast', hex: '#040506', metalness: 0, roughness: 0.3, price: 1900 },
  { id: 'carbon', label: 'Carbon fiber', note: 'Visible weave', hex: '#16181b', metalness: 0.3, roughness: 0.38, weave: true, price: 5200 },
  { id: 'silver', label: 'Silver', note: 'Bright metal finish', hex: '#a9afb4', metalness: 0.7, roughness: 0.34, price: 1900 },
  { id: 'white', label: 'White', note: 'Classic rally look', hex: '#dfe3e5', metalness: 0, roughness: 0.42, price: 1900 }
];

export const SOFT_TOPS = [
  { id: 'standard', label: 'Black fabric', note: 'Factory soft top', hex: '#17181a', price: 0 },
  { id: 'red', label: 'Dark red fabric', note: 'Matches red leather', hex: '#4d1116', price: 2400 },
  { id: 'navy', label: 'Navy fabric', note: 'Deep blue weave', hex: '#17223d', price: 2400 },
  { id: 'brown', label: 'Brown fabric', note: 'Matches tan leather', hex: '#4a3222', price: 2400 }
];
// The Aston Martin's pictures show a coupe, whose roof is gloss black from the factory.
const coupePictures = (car) => car.slug === 'aston-martin-db12-volante';
const COUPE_ROOFS = ROOFS.filter((r) => r.id !== 'black').map((r) => (r.id === 'standard' ? { ...r, label: 'Gloss black', swatch: '#0b0c0e' } : r));
// The Mercedes-Benz pictures show a sedan with a painted steel roof.
const isConvertible = (car) => !coupePictures(car) && car.slug !== 'mercedes-e-class-cabriolet' && /volante|cabriolet|roadster|spyder/i.test(car.slug);
export const roofsFor = (car) => (coupePictures(car) ? COUPE_ROOFS : isConvertible(car) ? SOFT_TOPS : ROOFS);
export const roofLabel = (car) => (isConvertible(car) ? 'Soft top' : 'Roof');

// "sound" picks the engine in audio/engineSynth.js.
export const ENGINE_SWAPS = [
  { id: 'flat6', sound: 'flat6', label: '4.0L flat-six', note: 'Raspy, revs to 8,800 rpm', horsepower: 502, price: 38000 },
  { id: 'v8tt', sound: 'v8tt', label: '4.4L twin-turbo V8', note: 'Deep, with pops off the throttle', horsepower: 617, price: 42000 },
  { id: 'v8sc', sound: 'v8sc', label: '6.2L supercharged V8', note: 'Deep, rough American V8', horsepower: 682, price: 46000 },
  { id: 'v10', sound: 'v10', label: '5.2L V10', note: 'Hard-edged howl', horsepower: 631, price: 64000 },
  { id: 'v12', sound: 'v12', label: '6.5L V12', note: 'A high, smooth scream', horsepower: 789, price: 98000 },
  { id: 'electric', sound: 'electric', label: 'Tri-motor electric', note: 'Quiet hum, no exhaust', horsepower: 1006, price: 58000 }
];

const ORIGINAL_SOUND = {
  'bmw-m5-competition': 'v8tt',
  'porsche-911-carrera': 'flat6',
  'mercedes-e-class-cabriolet': 'i6',
  'audi-rs-etron-gt': 'electric',
  'aston-martin-db12-volante': 'v8am',
  'cadillac-escalade-v-series': 'v8sc',
  'lamborghini-aventador-svj': 'v12',
  'land-rover-defender-110': 'i6',
  'chevrolet-camaro-ss': 'v8sc'
};
const ORIGINAL_NOTE = {
  'lamborghini-aventador-svj': 'A high, smooth V12 scream',
  'land-rover-defender-110': 'Smooth turbo straight-six',
  'chevrolet-camaro-ss': 'Deep, rough American V8'
};
const SOUND_NOTE = {
  v8am: 'Barking twin-turbo V8',
  flat6: 'Raspy flat-six', i6: 'Smooth straight-six', v8tt: 'Deep twin-turbo V8', v8sc: 'Rough supercharged V8', electric: 'Quiet electric hum, no exhaust'
};

export function enginesFor(car) {
  const s = car.specifications || {};
  const sound = ORIGINAL_SOUND[car.slug] || (/electric/i.test(car.fuelType || '') ? 'electric' : 'v8tt');
  const sprint = parseFloat(s.zeroToSixty) || null;
  const original = { id: 'original', sound, label: s.engine || 'Original engine', note: ORIGINAL_NOTE[car.slug] || SOUND_NOTE[sound], horsepower: s.horsepower, sprint, price: 0, original: true };
  const swaps = ENGINE_SWAPS.filter((e) => !(e.sound === sound && Math.abs(e.horsepower - s.horsepower) < 40)).map((e) => ({
    ...e,
    // A rough estimate: more power helps less and less, because grip is the limit.
    sprint: sprint && s.horsepower ? Math.max(2, sprint * Math.sqrt(s.horsepower / e.horsepower)) : null
  }));
  return [original, ...swaps];
}

export const defaultBuild = (car) => ({
  color: car.defaultColor || car.colors?.[0]?.hex || '',
  finish: null,
  wheel: car.slug === 'porsche-911-carrera' ? 'satin-gold' : 'alloy-silver',
  caliper: 'standard',
  front: 'white',
  rear: 'red',
  roof: 'standard',
  engine: 'original'
});

const pick = (list, id) => list.find((o) => o.id === id) || list[0];

export function describeBuild(car, build) {
  const base = defaultBuild(car);
  const paint = car.colors?.find((c) => c.hex === build.color) || car.colors?.[0];
  const wheel = pick(WHEEL_FINISHES, build.wheel);
  const parts = {
    front: pick(FRONT_LIGHTS, build.front),
    rear: pick(REAR_LIGHTS, build.rear),
    // Wheels the car already comes with cost nothing.
    wheel: build.wheel === base.wheel ? { ...wheel, price: 0 } : wheel,
    caliper: pick(CALIPERS, build.caliper),
    roof: pick(roofsFor(car), build.roof),
    engine: pick(enginesFor(car), build.engine)
  };
  const extras = Object.values(parts).reduce((sum, p) => sum + p.price, 0);
  return {
    ...parts,
    paint,
    extras,
    total: car.price + extras,
    lines: [
      ['Paint', `${paint?.name || 'Standard'}${build.finish ? `, ${build.finish.toLowerCase()}` : ''}`, 0],
      ['Front lights', parts.front.label, parts.front.price],
      ['Rear lights', parts.rear.label, parts.rear.price],
      ['Wheels', parts.wheel.label, parts.wheel.price],
      ['Brake calipers', parts.caliper.label, parts.caliper.price],
      [roofLabel(car), parts.roof.label, parts.roof.price],
      ['Engine', parts.engine.label, parts.engine.price]
    ]
  };
}

// Remembers the finished build so it can go with a booking.
const KEY = 'autoverse_build';
export function saveBuild(car, summary) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ carId: car.id, total: summary.total, text: summary.lines.map(([k, v]) => `${k}: ${v}`).join('; ') }));
  } catch {
    // Private browsing: the build just isn't remembered.
  }
}
export function readBuild(carId) {
  try {
    const b = JSON.parse(localStorage.getItem(KEY));
    return b?.carId === carId && typeof b.text === 'string' ? b : null;
  } catch {
    return null;
  }
}
