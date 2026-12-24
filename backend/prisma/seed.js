const bcrypt = require('bcryptjs');
const { isDev } = require('../src/config/security');

const moreCars = require('../../frontend/src/config/more-cars.json');

const brandsSeed = [
  { id: 'brand-bmw', name: 'BMW', slug: 'bmw', country: 'Germany', logoUrl: '/images/brands/bmw.svg', description: 'Bavarian precision engineering and M performance luxury.' },
  { id: 'brand-porsche', name: 'Porsche', slug: 'porsche', country: 'Germany', logoUrl: '/images/brands/porsche.svg', description: 'Iconic Stuttgart rear-engined sports cars and GT coupes.' },
  { id: 'brand-mercedes', name: 'Mercedes-Benz', slug: 'mercedes-benz', country: 'Germany', logoUrl: '/images/brands/mercedes.svg', description: 'Handcrafted executive cabriolets, sedans, and AMG icons.' },
  { id: 'brand-audi', name: 'Audi', slug: 'audi', country: 'Germany', logoUrl: '/images/brands/audi.svg', description: 'Vorsprung durch Technik — electric RS grand tourers.' },
  { id: 'brand-aston', name: 'Aston Martin', slug: 'aston-martin', country: 'United Kingdom', logoUrl: '/images/brands/aston-martin.svg', description: 'British bespoke super-tourers sculpted in carbon and leather.' },
  { id: 'brand-cadillac', name: 'Cadillac', slug: 'cadillac', country: 'United States', logoUrl: '/images/brands/cadillac.svg', description: 'Commanding flagship luxury SUVs with supercharged V8 power.' },
];

const categoriesSeed = [
  { id: 'cat-sports', name: 'Sports Coupe', slug: 'sports-coupe', description: 'Track-capable grand tourers and iconic two-door coupes.' },
  { id: 'cat-sedan', name: 'Executive Sedan', slug: 'executive-sedan', description: 'High-output four-door performance flagship sedans.' },
  { id: 'cat-convertible', name: 'Cabriolet', slug: 'cabriolet', description: 'Open-top grand touring luxury convertibles.' },
  { id: 'cat-electric', name: 'Electric GT', slug: 'electric-gt', description: 'Zero-emission dual-motor hyper-touring sedans.' },
  { id: 'cat-suv', name: 'Flagship SUV', slug: 'flagship-suv', description: 'Full-size bespoke luxury sport utility vehicles.' },
];

const carsSeed = [
  {
    id: 'car-bmw-m5',
    name: 'BMW M5 Competition',
    slug: 'bmw-m5-competition',
    brandId: 'brand-bmw',
    categoryId: 'cat-sedan',
    year: 2026,
    price: 135400,
    condition: 'New',
    tagline: 'Executive authority meets 617-hp twin-turbo V8 poise.',
    description: 'Finished in Sapphire Black Metallic with cognac Merino leather and carbon-fiber cabin trim. Equipped with M xDrive all-wheel drive, adaptive M suspension, and full 3D cabin configurator.',
    mileage: '12 mi',
    fuelType: 'Petrol V8',
    transmission: '8-Speed M Steptronic',
    available: true,
    featured: true,
    rating: 4.9,
    reviewCount: 42,
    defaultColor: '#11141B',
    colors: [
      { name: 'Sapphire Black', hex: '#11141B', finish: 'Metallic' },
      { name: 'Guards Crimson', hex: '#B91C1C', finish: 'Metallic' },
      { name: 'Marina Bay Blue', hex: '#1D4ED8', finish: 'Metallic' },
      { name: 'Alpine Pearl', hex: '#E5E7EB', finish: 'Pearl' },
      { name: 'Frozen Slate', hex: '#4B5563', finish: 'Matte' }
    ],
    images: [
      { id: 'img-bmw-1', url: '/images/cars/bmw-m5.jpg', altText: 'BMW M5 Competition exterior', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-bmw',
        exteriorGlbUrl: '/models/cars/bmw-m5.glb',
        interiorGlbUrl: null,
        defaultLighting: 'studio-dark',
        bodyStyle: 'sedan',
        hotspots: [
          { id: 'hs-door-l', label: 'Soft-Close Carbon Door', target: 'door-left', position: [0.95, 0.72, 0.25], detail: 'Frameless acoustic glass with illuminated M sill plates and soft-close actuator.' },
          { id: 'hs-wheel-fl', label: '20" Forged Y-Spoke Wheel', target: 'wheel-fl', position: [0.96, 0.36, 1.38], detail: 'M Carbon-Ceramic 6-piston front calipers with Michelin Pilot Sport 4S.' },
          { id: 'hs-seat-drv', label: 'Cognac Merino Cabin', target: 'interior-seat', position: [0.36, 0.92, -0.05], detail: 'Ventilated multi-contour M Sport seats with illuminated headrest badges.' },
          { id: 'hs-headlight', label: 'BMW Laserlight Matrix', target: 'headlight', position: [0.68, 0.62, 2.08], detail: 'Adaptive twin-L LED matrix projectors with selective beam.' }
        ]
      }
    ],
    specifications: {
      engine: '4.4L TwinPower Turbo V8',
      horsepower: 617,
      torque: '750 Nm',
      zeroToSixty: '3.1 sec',
      topSpeed: '305 km/h',
      drivetrain: 'M xDrive AWD',
      seating: 5,
      rangeOrMpg: '10.6 L/100km',
      lengthMm: 4983,
      weightKg: 1945
    }
  },
  {
    id: 'car-porsche-911',
    name: 'Porsche 911 Carrera',
    slug: 'porsche-911-carrera',
    brandId: 'brand-porsche',
    categoryId: 'cat-sports',
    year: 2026,
    price: 148900,
    condition: 'New',
    tagline: 'Rear-engined flat-six purity with forged satin gold wheels.',
    description: 'The Porsche 911 Carrera blends timeless silhouette DNA with twin-turbo flat-six responsiveness, rear-axle steering, and Sport Chrono telemetry.',
    mileage: '18 mi',
    fuelType: 'Petrol Flat-6',
    transmission: '8-Speed PDK',
    available: true,
    featured: true,
    rating: 5.0,
    reviewCount: 68,
    defaultColor: '#C8102E',
    colors: [
      { name: 'Carmine Red', hex: '#C8102E', finish: 'Gloss' },
      { name: 'Jet Black', hex: '#101216', finish: 'Metallic' },
      { name: 'GT Silver', hex: '#9CA3AF', finish: 'Metallic' },
      { name: 'Gentian Blue', hex: '#1E3A8A', finish: 'Metallic' },
      { name: 'Chalk White', hex: '#E2E8F0', finish: 'Solid' }
    ],
    images: [
      { id: 'img-p911-1', url: '/images/cars/porsche-911.jpg', altText: 'Porsche 911 Carrera rear three-quarter', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-porsche',
        exteriorGlbUrl: '/models/cars/porsche-911.glb',
        interiorGlbUrl: null,
        defaultLighting: 'studio-dark',
        bodyStyle: 'coupe',
        hotspots: [
          { id: 'hs-door-l', label: 'Lightweight Alloy Door', target: 'door-left', position: [0.92, 0.68, 0.15], detail: 'Flush aerodynamic handles with acoustic laminated side glass.' },
          { id: 'hs-wheel-fl', label: '21" Forged Satin Gold', target: 'wheel-fl', position: [0.92, 0.35, 1.28], detail: 'Center-lock inspired forged wheels with PCCB yellow ceramic rotors.' },
          { id: 'hs-seat-drv', label: 'Sport Plus Bucket Cabin', target: 'interior-seat', position: [0.36, 0.85, -0.05], detail: '18-way adaptive leather sport seats with Race-Tex steering rim.' },
          { id: 'hs-headlight', label: 'HD-Matrix LED Optics', target: 'headlight', position: [0.64, 0.58, 1.92], detail: 'Four-point Porsche signature DRL with dynamic cornering.' }
        ]
      }
    ],
    specifications: {
      engine: '3.0L Twin-Turbo Flat-6',
      horsepower: 443,
      torque: '530 Nm',
      zeroToSixty: '3.3 sec',
      topSpeed: '308 km/h',
      drivetrain: 'Rear-Wheel Drive',
      seating: 4,
      rangeOrMpg: '10.1 L/100km',
      lengthMm: 4519,
      weightKg: 1520
    }
  },
  {
    id: 'car-mercedes-cabriolet',
    name: 'Mercedes-Benz E-Class Cabriolet',
    slug: 'mercedes-e-class-cabriolet',
    brandId: 'brand-mercedes',
    categoryId: 'cat-convertible',
    year: 2025,
    price: 94200,
    condition: 'New',
    tagline: 'Open-air grand touring sculpted for effortless refinement.',
    description: 'Four-season acoustic soft-top cabriolet featuring AIRSCARF neck-level heating, MBUX widescreen cockpit, and silky inline-6 mild-hybrid power.',
    mileage: '45 mi',
    fuelType: 'Mild Hybrid I6',
    transmission: '9G-TRONIC Auto',
    available: true,
    featured: true,
    rating: 4.8,
    reviewCount: 31,
    defaultColor: '#A61C28',
    colors: [
      { name: 'Patagonia Red', hex: '#A61C28', finish: 'Metallic' },
      { name: 'Obsidian Black', hex: '#14171F', finish: 'Metallic' },
      { name: 'Selenite Grey', hex: '#64748B', finish: 'Metallic' },
      { name: 'Polar White', hex: '#F1F5F9', finish: 'Solid' }
    ],
    images: [
      { id: 'img-mb-1', url: '/images/cars/mercedes-e-cabriolet.jpg', altText: 'Mercedes E-Class Cabriolet', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-mercedes',
        exteriorGlbUrl: '/models/cars/mercedes-e-class.glb',
        interiorGlbUrl: null,
        defaultLighting: 'daylight-atrium',
        bodyStyle: 'cabriolet',
        hotspots: [
          { id: 'hs-door-l', label: 'Pillarless Entry Door', target: 'door-left', position: [-0.94, 0.70, 0.2], detail: 'Automated seat-belt presenter and ambient 64-color door trim.' },
          { id: 'hs-wheel-fl', label: '19" AMG Twin-5-Spoke', target: 'wheel-fl', position: [-0.95, 0.36, 1.36], detail: 'Aero-optimized diamond-turned alloy wheels.' },
          { id: 'hs-seat-drv', label: 'Nappa Open-Air Cabin', target: 'interior-seat', position: [-0.36, 0.88, -0.05], detail: 'Sun-reflective Nappa leather with AIRSCARF and Burmester audio.' }
        ]
      }
    ],
    specifications: {
      engine: '3.0L Inline-6 EQ Boost',
      horsepower: 362,
      torque: '500 Nm',
      zeroToSixty: '4.7 sec',
      topSpeed: '250 km/h',
      drivetrain: '4MATIC AWD',
      seating: 4,
      rangeOrMpg: '8.9 L/100km',
      lengthMm: 4846,
      weightKg: 1890
    }
  },
  {
    id: 'car-audi-rs-etron',
    name: 'Audi RS e-tron GT',
    slug: 'audi-rs-etron-gt',
    brandId: 'brand-audi',
    categoryId: 'cat-electric',
    year: 2026,
    price: 147100,
    condition: 'New',
    tagline: 'Silent dual-motor electric fury with quattro precision.',
    description: '800-volt rapid charging meets 637 horsepower of instant electric torque, carbon-fiber roof architecture, and adaptive three-chamber air suspension.',
    mileage: '10 mi',
    fuelType: 'Dual-Motor Electric',
    transmission: '2-Speed Direct Drive',
    available: true,
    featured: true,
    rating: 4.9,
    reviewCount: 29,
    defaultColor: '#1E40AF',
    colors: [
      { name: 'Ascari Blue', hex: '#1E40AF', finish: 'Metallic' },
      { name: 'Kemora Grey', hex: '#64748B', finish: 'Metallic' },
      { name: 'Mythos Black', hex: '#111318', finish: 'Metallic' },
      { name: 'Tango Red', hex: '#DC2626', finish: 'Metallic' }
    ],
    images: [
      { id: 'img-audi-1', url: '/images/cars/audi-rs-etron.jpg', altText: 'Audi RS e-tron GT', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-audi',
        exteriorGlbUrl: '/models/cars/audi-etron-gt.glb',
        interiorGlbUrl: null,
        defaultLighting: 'daylight-atrium',
        bodyStyle: 'sedan',
        hotspots: [
          { id: 'hs-door-l', label: 'Sculpted Aero Door', target: 'door-left', position: [0.95, 0.70, 0.22], detail: 'Deep aerodynamic undercut channels airflow around rear wheel arches.' },
          { id: 'hs-wheel-fl', label: '21" Aero Blade Forged', target: 'wheel-fl', position: [0.95, 0.36, 1.38], detail: 'Tungsten-carbide coated brake discs with aero blades.' },
          { id: 'hs-seat-drv', label: 'Dinamica Driver Cockpit', target: 'interior-seat', position: [0.36, 0.86, -0.05], detail: 'Monoposto driver-focused cockpit with Audi Virtual Cockpit Plus.' }
        ]
      }
    ],
    specifications: {
      engine: 'Dual Permanent-Magnet EV',
      horsepower: 637,
      torque: '830 Nm',
      zeroToSixty: '3.1 sec',
      topSpeed: '250 km/h',
      drivetrain: 'Electric quattro AWD',
      seating: 5,
      rangeOrMpg: '472 km WLTP',
      lengthMm: 4989,
      weightKg: 2347
    }
  },
  {
    id: 'car-aston-db12',
    name: 'Aston Martin DB12 S Volante',
    slug: 'aston-martin-db12-volante',
    brandId: 'brand-aston',
    categoryId: 'cat-convertible',
    year: 2026,
    price: 265000,
    condition: 'New',
    tagline: 'Hand-built British super-tourer with 671-hp twin-turbo V8.',
    description: 'Bespoke Supernova Red bodywork, bright-finish signature vane grille, Bridge of Weir hand-stitched leather interior, and Bowers & Wilkins acoustic staging.',
    mileage: '8 mi',
    fuelType: 'Petrol V8',
    transmission: '8-Speed ZF Auto',
    available: true,
    featured: true,
    rating: 5.0,
    reviewCount: 19,
    defaultColor: '#991B1B',
    colors: [
      { name: 'Supernova Red', hex: '#991B1B', finish: 'Metallic' },
      { name: 'Aston Racing Green', hex: '#064E3B', finish: 'Metallic' },
      { name: 'Xenon Grey', hex: '#374151', finish: 'Metallic' },
      { name: 'Onyx Black', hex: '#0F1115', finish: 'Metallic' }
    ],
    images: [
      { id: 'img-aston-1', url: '/images/cars/aston-db12.jpg', altText: 'Aston Martin DB12 Volante', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-aston',
        exteriorGlbUrl: '/models/cars/aston-db11.glb',
        interiorGlbUrl: null,
        defaultLighting: 'sunset-lounge',
        bodyStyle: 'cabriolet',
        hotspots: [
          { id: 'hs-door-l', label: 'Swan-Wing Door', target: 'door-left', position: [-0.94, 0.70, 0.2], detail: 'Signature 12-degree upward-angled swan-wing door geometry.' },
          { id: 'hs-wheel-fl', label: '21" Forged Y-Spoke', target: 'wheel-fl', position: [-0.95, 0.36, 1.36], detail: 'Satin bronze forged alloys with carbon-ceramic brake package.' },
          { id: 'hs-seat-drv', label: 'Bridge of Weir Cabin', target: 'interior-seat', position: [-0.36, 0.86, -0.05], detail: 'Hand-quilted ivory & obsidian leather with knurled rotary dials.' }
        ]
      }
    ],
    specifications: {
      engine: '4.0L Twin-Turbo V8',
      horsepower: 671,
      torque: '800 Nm',
      zeroToSixty: '3.6 sec',
      topSpeed: '325 km/h',
      drivetrain: 'Rear-Wheel Drive',
      seating: 4,
      rangeOrMpg: '12.2 L/100km',
      lengthMm: 4725,
      weightKg: 1798
    }
  },
  {
    id: 'car-cadillac-escalade',
    name: 'Cadillac Escalade V-Series',
    slug: 'cadillac-escalade-v-series',
    brandId: 'brand-cadillac',
    categoryId: 'cat-suv',
    year: 2025,
    price: 154200,
    condition: 'Used',
    tagline: 'Commanding flagship SUV with supercharged 682-hp V8.',
    description: '38-inch curved OLED pillar-to-pillar display, AKG Studio Reference 36-speaker audio, Magnetic Ride Control, and executive second-row captain chairs.',
    mileage: '4,120 mi',
    fuelType: 'Supercharged V8',
    transmission: '10-Speed Auto',
    available: true,
    featured: false,
    rating: 4.7,
    reviewCount: 54,
    defaultColor: '#0F131A',
    colors: [
      { name: 'Black Raven', hex: '#0F131A', finish: 'Metallic' },
      { name: 'Argent Silver', hex: '#94A3B8', finish: 'Metallic' },
      { name: 'Crystal White', hex: '#F8FAFC', finish: 'Pearl' },
      { name: 'Deep Emerald', hex: '#115E59', finish: 'Metallic' }
    ],
    images: [
      { id: 'img-cad-1', url: '/images/cars/cadillac-escalade.jpg', altText: 'Cadillac Escalade V-Series', angle: 'exterior', isPrimary: true }
    ],
    models3D: [
      {
        id: 'm3d-cadillac',
        exteriorGlbUrl: '/models/cars/cadillac-escalade.glb',
        interiorGlbUrl: null,
        defaultLighting: 'studio-dark',
        bodyStyle: 'suv',
        hotspots: [
          { id: 'hs-door-l', label: 'Power-Assist Cabin Door', target: 'door-left', position: [0.98, 0.85, 0.25], detail: 'Power retractable assist steps and soft-close executive doors.' },
          { id: 'hs-wheel-fl', label: '22" V-Series Forged', target: 'wheel-fl', position: [0.98, 0.40, 1.42], detail: 'Brembo 6-piston Edge Red calipers behind 22-inch split-spoke alloys.' },
          { id: 'hs-seat-drv', label: '38" OLED Lounge Cabin', target: 'interior-seat', position: [0.36, 1.05, -0.05], detail: 'Full semi-aniline leather with 16-way massage and Super Cruise.' }
        ]
      }
    ],
    specifications: {
      engine: '6.2L Supercharged V8',
      horsepower: 682,
      torque: '885 Nm',
      zeroToSixty: '4.4 sec',
      topSpeed: '200 km/h',
      drivetrain: 'Active AWD',
      seating: 7,
      rangeOrMpg: '16.8 L/100km',
      lengthMm: 5382,
      weightKg: 2820
    }
  }
];

// These are shared with the website, which shows them when the server is offline.
brandsSeed.push(...moreCars.brands);
carsSeed.push(...moreCars.cars);

const accessoriesSeed = [
  {
    id: 'acc-1',
    name: '21" Forged Carbon-Bronze Monoblock Wheel Set',
    slug: 'forged-carbon-bronze-wheel-set',
    category: 'Wheels & Tires',
    price: 6800,
    stock: 8,
    compatible: 'BMW M5, Porsche 911, Audi RS e-tron GT',
    imageUrl: '/images/accessories/carbon-wheel.webp',
    description: 'Aerospace-grade 6061-T6 forged monoblock wheels reducing unsprung mass by 4.2 kg per corner.',
    rating: 4.9
  },
  {
    id: 'acc-2',
    name: 'Carbon-Ceramic 6-Piston Brake Upgrade Kit',
    slug: 'carbon-ceramic-brake-kit',
    category: 'Performance',
    price: 9400,
    stock: 5,
    compatible: 'BMW M5, Aston Martin DB12, Porsche 911',
    imageUrl: '/images/accessories/ceramic-brakes.webp',
    description: '420mm cross-drilled carbon-ceramic rotors with fade-free track stopping performance.',
    rating: 5.0
  },
  {
    id: 'acc-3',
    name: 'Alcantara & Carbon LED Performance Steering Wheel',
    slug: 'alcantara-carbon-steering-wheel',
    category: 'Interior',
    price: 2150,
    stock: 14,
    compatible: 'BMW M5, Mercedes E-Class, Audi RS',
    imageUrl: '/images/accessories/alcantara-wheel.webp',
    description: 'Hand-wrapped Italian Alcantara grip with integrated shift telemetry LED display.',
    rating: 4.8
  },
  {
    id: 'acc-4',
    name: 'Dry-Carbon Active Rear Aero Wing',
    slug: 'dry-carbon-aero-wing',
    category: 'Exterior Aero',
    price: 3600,
    stock: 6,
    compatible: 'Porsche 911 Carrera, BMW M5',
    imageUrl: '/images/accessories/carbon-spoiler.webp',
    description: 'Autoclaved 2x2 twill carbon fiber rear wing engineered for 115 kg high-speed downforce.',
    rating: 4.9
  },
  {
    id: 'acc-5',
    name: 'Valved Titanium Quad Exhaust System',
    slug: 'valved-titanium-exhaust',
    category: 'Performance',
    price: 5400,
    stock: 7,
    compatible: 'BMW M5, Aston Martin DB12, Porsche 911',
    imageUrl: '/images/accessories/exhaust-titanium.webp',
    description: 'Featherweight Grade-5 titanium acoustic exhaust with remote valve control.',
    rating: 4.9
  },
  {
    id: 'acc-6',
    name: 'Bespoke Diamond-Quilted Merino Floor Mats',
    slug: 'diamond-quilted-floor-mats',
    category: 'Interior',
    price: 780,
    stock: 24,
    compatible: 'All AUTOVERSE Flagship Vehicles',
    imageUrl: '/images/accessories/floor-mats.webp',
    description: 'Double-stitched cognac & obsidian floor mats with brushed aluminum heel plates.',
    rating: 4.7
  }
];

// Development gets a sample customer and owner with a public password. A live site gets only the owner,
// from ADMIN_EMAIL and ADMIN_PASSWORD.
async function createSeedUsers() {
  const base = { isEmailVerified: true, isPhoneVerified: false, tokenVersion: 0, createdAt: new Date().toISOString() };
  if (!isDev()) {
    const { ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, ADMIN_PHONE } = process.env;
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) to create the owner account.');
    }
    return [{
      ...base, id: 'user-owner', name: ADMIN_NAME || 'Owner', email: ADMIN_EMAIL.trim().toLowerCase(), phone: ADMIN_PHONE || 'owner',
      passwordHash: await bcrypt.hash(ADMIN_PASSWORD, 12), role: 'ADMIN'
    }];
  }
  const passwordHash = await bcrypt.hash('Autoverse@2026', 10);
  return [
    { ...base, id: 'user-demo-1', name: 'Alex Vance', email: 'alex@autoverse.luxury', phone: '+15550109988', passwordHash, role: 'USER', city: 'San Francisco, US' },
    { ...base, id: 'user-admin-1', name: 'Elena Rostova', email: 'admin@autoverse.luxury', phone: '+15550100001', passwordHash, role: 'ADMIN', city: 'Munich, DE' }
  ];
}

// Safe to run at every start: it only adds what's missing and never overwrites the owner's changes.
async function seedWithPrisma(prisma) {
  if (process.env.SKIP_OWNER !== 'true' && (isDev() || !(await prisma.users.findFirst({ where: { role: 'ADMIN' } })))) {
    for (const u of await createSeedUsers()) await prisma.users.upsert({ where: { email: u.email }, update: {}, create: u });
  }
  for (const b of brandsSeed) {
    await prisma.brands.upsert({ where: { slug: b.slug }, update: {}, create: b });
  }
  for (const c of categoriesSeed) {
    await prisma.categories.upsert({ where: { slug: c.slug }, update: {}, create: c });
  }
  for (const car of carsSeed) {
    const { images, models3D, specifications, ...carData } = car;
    await prisma.cars.upsert({
      where: { slug: car.slug },
      update: {},
      create: {
        ...carData,
        images: { create: images },
        models3D: { create: models3D },
        specifications: { create: specifications }
      }
    });
  }
  for (const acc of accessoriesSeed) {
    await prisma.accessories.upsert({ where: { slug: acc.slug }, update: {}, create: acc });
  }
}

if (require.main === module) {
  require('dotenv').config();
  const { PrismaClient } = require('@prisma/client');
  const prisma = new PrismaClient();
  seedWithPrisma(prisma)
    .then(() => {
      console.log(process.env.SKIP_OWNER === 'true' ? 'Cars are in the database.' : 'Cars and owner account are in the database.');
      return prisma.$disconnect();
    })
    .catch((err) => {
      console.error('Seed failed:', err.message);
      process.exit(1);
    });
}

module.exports = {
  brandsSeed,
  categoriesSeed,
  carsSeed,
  accessoriesSeed,
  createSeedUsers,
  seedWithPrisma
};
