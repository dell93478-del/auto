// Kept separate from vehicleConfig so ordinary pages don't have to download the 3D engine.
export function resolveModelUrl(car) {
  const url = car?.models3D?.[0]?.exteriorGlbUrl;
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  return /\.(glb|gltf)$/i.test(trimmed) ? trimmed : null;
}

// Starts downloading a car at once, side by side with the 3D viewer's own code.
const asked = new Set();
export function preloadModel(car) {
  const url = resolveModelUrl(car);
  if (!url || asked.has(url)) return;
  asked.add(url);
  const link = Object.assign(document.createElement('link'), { rel: 'preload', as: 'fetch', href: url, crossOrigin: 'anonymous' });
  document.head.append(link);
}

// Said on the page when the 3D car isn't the exact one for sale.
const STAND_INS = {
  'porsche-911.glb': 'The cabin shown is from the sportier 911 GT3 of the same generation.',
  'aston-db11.glb': 'The 3D view shows the Aston Martin DB11 coupe, a close relative.',
  'mercedes-e-class.glb': 'The 3D view shows an earlier E-Class sedan (W212). The car for sale is a convertible.'
};
export const standIn = (car) => STAND_INS[resolveModelUrl(car)?.split('/').pop()] || null;

const WITH_INTERIOR = ['porsche-911.glb', 'bmw-m5.glb', 'audi-etron-gt.glb', 'cadillac-escalade.glb', 'aston-db11.glb', 'mercedes-e-class.glb'];

export function hasInterior(car) {
  const url = resolveModelUrl(car);
  return Boolean(url && WITH_INTERIOR.some((file) => url.endsWith(file)));
}
