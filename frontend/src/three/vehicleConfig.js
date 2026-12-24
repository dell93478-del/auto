import { useGLTF } from '@react-three/drei';

// Configure local Draco decoder once so GLB loading has zero external CDN dependency
useGLTF.setDecoderPath('/draco/');

export { PAINT_FINISHES, WHEEL_FINISHES } from '../config/build';

export const INTERIOR_LEATHERS = [
  { id: 'obsidian', label: 'Charcoal', hex: '#1C1E25', roughness: 0.54 },
  { id: 'cognac', label: 'Cognac', hex: '#6B4028', roughness: 0.56 },
  { id: 'ivory', label: 'Ivory', hex: '#DDD4C6', roughness: 0.52 },
  { id: 'bordeaux', label: 'Bordeaux', hex: '#5E1B24', roughness: 0.55 }
];

export const INTERIOR_TRIMS = [
  { id: 'carbon', label: 'Carbon', hex: '#1c1e22', metalness: 0.2, roughness: 0.5 },
  { id: 'walnut', label: 'Walnut', hex: '#543522', metalness: 0.1, roughness: 0.62 },
  { id: 'champagne', label: 'Brushed metal', hex: '#B49669', metalness: 0.85, roughness: 0.26 },
  { id: 'piano', label: 'Piano black', hex: '#0F1013', metalness: 0.25, roughness: 0.12 }
];

export { resolveModelUrl } from './modelUrl';

// lamps: which materials light up and where, in meters from the middle of the car (one side; it is mirrored).
//   "@front" and "@rear" pick the half of a material that is shared by both ends of the car.
// roof: the painted area that changes color: above "above", between "back" and "front".
//   materials: set when the roof isn't painted with the body, like the Aston Martin's black one.
export const VEHICLE_MODEL_PROFILES = {
  '/models/cars/bmw-m5.glb': {
    label: 'BMW M5 F90',
    attribution: {
      title: '2018 BMW M5',
      author: 'Outlaw Games™',
      license: 'CC-BY-NC-4.0',
      source: 'https://sketchfab.com/3d-models/2018-bmw-m5-30fa0c4408bc43be8c3a67c51fcc6184'
    },
    lamps: {
      front: { glow: ['bM_LightBucket_Max1@front'], lens: ['bM_LightGlassNormal_Clear_Low1@front'], at: [[0.66, 0.69, 2.3]] },
      rear: { lens: ['bM_LightGlassNormal_OuterRed_Low1', 'bM_LightGlass_Red_Low1'], at: [[0.66, 0.92, -2.34]] },
      pipes: [[0.58, 0.35, -2.42]]
    },
    roof: { above: 1.3, back: -1.33, front: 0.37 },
    paintMaterials: ['bM_CarPaint_Max1'],
    wheelRimMaterials: ['bM_Rim_Main_Max1', 'bM_Rim_NoTint_Max1'],
    brakeRotorMaterials: ['bMAT_Details_Disk1'],
    caliperMaterials: ['Caliper1Mtl'],
    headlightEmitMaterials: ['emis'],
    headlightGlassMaterials: ['bM_LightGlassNormal_Clear_Low1'],
    taillightMaterials: ['bM_LightGlassNormal_OuterRed_Low1', 'bM_LightGlass_Red_Low1'],
    glassMaterials: ['bM_Glass_WindowFront_Low1'],
    tintedGlassOpacity: 0.36,
    rubberMaterials: ['bM_Opaque_RubberRough_Max1', 'BMW_M5CSRewardRecycled_2022_Wheel1A_3D_3DWheel1A_Material'],
    chromeMaterials: ['bM_Opaque_ChromeSmooth_Max1', 'bM_Opaque_NickelSmooth_Max1', 'bM_Opaque_NickelRough_Max1'],
    interiorSeatMaterials: ['bM_Interior_Max1'],
    interiorTrimMaterials: ['bM_CarPaint_Trim_CarbonA_Max1'],
    doors: {
      left: {
        match: (name) => /DoorL6_Mesh|DoorL_Glass4_Mesh|MirrorBaseL6_Mesh|MirrorL6_Mesh/i.test(name),
        hinge: [0.915, 0.85, 0.945],
        openAngle: -0.92
      },
      right: {
        match: (name) => /DoorR6_Mesh|DoorR_Glass4_Mesh|MirrorBaseR6_Mesh|MirrorR6_Mesh/i.test(name),
        hinge: [-0.915, 0.85, 0.945],
        openAngle: 0.92
      }
    },
    interiorCameras: {
      driver: { label: 'Driver Cockpit', pos: [0.39, 1.13, 0.02], target: [0.34, 1.00, 0.85] },
      center: { label: 'Center Console', pos: [0.0, 1.13, -0.04], target: [0.0, 0.96, 0.85] },
      passenger: { label: 'Co-Pilot View', pos: [-0.39, 1.13, 0.02], target: [-0.14, 1.00, 0.85] },
      seats: { pos: [0.0, 1.1, 0.5], target: [0.0, 0.78, -0.6] }
    },
    capabilities: {
      paint: true,
      finish: true,
      wheels: true,
      doors: true,
      headlights: true,
      interior: true,
      interiorCustomization: true
    }
  },
  '/models/cars/porsche-911.glb': {
    label: 'Porsche 911 Carrera 4S',
    attribution: {
      title: '(FREE) Porsche 911 Carrera 4S',
      author: 'Karol Miklas / Lionsharp Studios',
      license: 'CC-BY-SA-4.0',
      source: 'https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf',
      cabin: {
        title: 'Porsche 911 GT3',
        author: 'ChevroletSS',
        license: 'CC-BY-4.0',
        source: 'https://sketchfab.com/3d-models/porsche-911-gt3-78d5c47ab2554c2592b7e499179a0792'
      }
    },
    lamps: {
      front: { glow: ['lights'], lens: ['glass'], at: [[0.66, 0.7, 1.9]] },
      rear: { lens: ['tex_shiny@rear'], at: [[0.68, 0.68, -2.1]] },
      pipes: [[0.5, 0.27, -2.24]]
    },
    roof: { above: 1.14, back: -1.06, front: 0.18 },
    paintMaterials: ['paint'],
    wheelRimMaterials: ['wheel_rim_alloy'],
    brakeRotorMaterials: [],
    caliperMaterials: ['Material.001'],
    headlightEmitMaterials: [],
    headlightGlassMaterials: [],
    taillightMaterials: [],
    glassMaterials: ['window', 'glass'],
    tintedGlassOpacity: 0.5,
    rubberMaterials: ['rubber'],
    chromeMaterials: ['silver'],
    interiorSeatMaterials: ['cabin_leather'],
    interiorTrimMaterials: ['cabin_trim'],
    doors: null,
    interiorCameras: {
      driver: { pos: [0.36, 1.03, -0.26], target: [0.33, 0.9, 0.8] },
      center: { pos: [0.0, 1.03, -0.3], target: [0.0, 0.84, 0.8] },
      passenger: { pos: [-0.36, 1.03, -0.26], target: [-0.12, 0.88, 0.8] },
      seats: { pos: [0.0, 1.05, 0.33], target: [0.0, 0.7, -0.6] }
    },
    capabilities: {
      paint: true,
      finish: true,
      wheels: true,
      doors: false,
      headlights: true,
      interior: true,
      interiorCustomization: true
    }
  },
  '/models/cars/audi-etron-gt.glb': {
    label: 'Audi e-tron GT',
    attribution: {
      title: 'Audi e-Tron GT - made with Blender',
      author: 'gbarzu',
      license: 'CC-BY-4.0',
      source: 'https://sketchfab.com/3d-models/audi-e-tron-gt-made-with-blender-a48a8c4ac4474c47b8ddf5bba754db40'
    },
    lamps: {
      front: { glow: ['LedLights@front'], lens: ['HeadlightsGlassEevee@front'], at: [[0.72, 0.69, 2.24]] },
      rear: { lens: ['2022_Audi_RS_e-tron_GT_Material__2125663850.001', '2022_Audi_RS_e-tron_GT_BrakeLights2'], at: [[0.66, 0.81, -2.36]] },
      pipes: [[0.6, 0.3, -2.42]]
    },
    roof: { above: 1.2, back: -1.25, front: 0.36, glass: /^Plane\.?073/ },
    paintMaterials: ['BodyMain', 'BodyMainPatterned'],
    wheelRimMaterials: ['silver.002', 'silver.003'],
    brakeRotorMaterials: ['DiskMEtalLight', 'DiskMEtalLight.001'],
    caliperMaterials: ['BrakeCaliper'],
    headlightEmitMaterials: ['LedLights'],
    headlightGlassMaterials: ['HeadlightsGlassEevee'],
    taillightMaterials: ['2022_Audi_RS_e-tron_GT_BrakeLights2', '2022_Audi_RS_e-tron_GT_Material__2125663850.001'],
    glassMaterials: ['Windows', 'TintedWindows', 'TintedWindows2'],
    tintedGlassOpacity: 0.36,
    rubberMaterials: ['rubber.001', 'rubber.002', 'rubber.003', 'Rubber'],
    chromeMaterials: ['Chrome', 'Aluminum', 'GrayMetal'],
    // This model has no seats, so there is no leather to choose.
    interiorSeatMaterials: [],
    interiorTrimMaterials: ['InteriorBlack', 'intMetallDk', 'intPlasticDkmatte.001'],
    interiorScreenMaterials: [],
    doors: null,
    interiorCameras: {
      driver: { label: 'Driver Cockpit', pos: [0.37, 1.06, 0.0], target: [0.36, 0.98, 0.86] },
      center: { label: 'Center Console', pos: [0.0, 1.05, -0.04], target: [0.0, 0.94, 0.86] },
      passenger: { label: 'Co-Pilot View', pos: [-0.37, 1.06, 0.0], target: [-0.14, 0.96, 0.86] }
    },
    capabilities: {
      paint: true,
      finish: true,
      wheels: true,
      doors: false,
      headlights: true,
      interior: true,
      interiorCustomization: true
    }
  },
  '/models/cars/mercedes-e-class.glb': {
    label: 'Mercedes-Benz E-Class (W212)',
    attribution: {
      title: 'Mercedes E Class W212',
      author: 'Peter_D (better_peter)',
      license: 'CC-BY-4.0',
      source: 'https://sketchfab.com/3d-models/mercedes-e-class-w212-119c5e10733142b197aa53b86f6aeb04'
    },
    lamps: {
      front: { glow: ['mat_lights_front'], lens: ['mat_lights_glass@front'], at: [[0.68, 0.72, 2.08]] },
      rear: { lens: ['mat_lights_rear', 'mat_lights_glass2'], at: [[0.7, 0.86, -2.36]] },
      pipes: [[0.55, 0.3, -2.5]]
    },
    roof: { above: 1.28, back: -1.1, front: 0.45 },
    paintMaterials: ['mat_body'],
    wheelRimMaterials: ['mat_wheels'],
    brakeRotorMaterials: ['mat_brakes'],
    caliperMaterials: [],
    headlightEmitMaterials: ['mat_lights_front'],
    headlightGlassMaterials: ['mat_lights_glass'],
    taillightMaterials: ['mat_lights_rear'],
    glassMaterials: ['mat_glass'],
    tintedGlassOpacity: 0.36,
    rubberMaterials: ['mat_tires'],
    chromeMaterials: ['mat_chrome'],
    interiorSeatMaterials: ['mat_leather'],
    interiorTrimMaterials: [],
    interiorScreenMaterials: [],
    doors: {
      left: { match: (name) => /DoorFL/i.test(name), hinge: [0.93, 0.68, 0.86], openAngle: -0.95 },
      right: { match: (name) => /DoorFR/i.test(name), hinge: [-0.93, 0.68, 0.86], openAngle: 0.95 }
    },
    interiorCameras: {
      driver: { pos: [0.37, 1.12, -0.12], target: [0.35, 0.99, 0.8] },
      center: { pos: [0.0, 1.12, -0.18], target: [0.0, 0.94, 0.8] },
      passenger: { pos: [-0.37, 1.12, -0.12], target: [-0.14, 0.99, 0.8] },
      seats: { pos: [0.0, 1.1, 0.36], target: [0.0, 0.76, -0.5] }
    },
    capabilities: { paint: true, finish: true, wheels: true, doors: true, headlights: true, interior: true, interiorCustomization: true }
  },
  '/models/cars/aston-db11.glb': {
    label: 'Aston Martin DB11',
    attribution: {
      title: '2017 Aston Martin DB11 [5.2L Twin-Turbo V12]',
      author: 'Hari (Hari31)',
      license: 'CC-BY-4.0',
      source: 'https://sketchfab.com/3d-models/2017-aston-martin-db11-52l-twin-turbo-v12-936854ba7dde46f09a47d355d433808c'
    },
    lamps: {
      front: { glow: ['Day_Lights'], lens: ['Lights_Glass@front'], at: [[0.68, 0.62, 2.0]] },
      rear: { lens: ['Taillights', 'Brake_Lights', 'Rear_Lights_Housing'], at: [[0.66, 0.74, -2.2]] },
      pipes: [[0.55, 0.28, -2.36]]
    },
    roof: { above: 1.0, back: -1.4, front: 0.35, materials: ['Painted_Black'] },
    paintMaterials: ['Body_Color'],
    wheelRimMaterials: ['Rim_White', 'Wheel_Spokes'],
    brakeRotorMaterials: ['Brake_Disc'],
    caliperMaterials: ['Chassis'],
    headlightEmitMaterials: ['Day_Lights'],
    headlightGlassMaterials: ['Lights_Glass'],
    taillightMaterials: ['Taillights', 'Brake_Lights'],
    glassMaterials: ['Glass'],
    tintedGlassOpacity: 0.36,
    rubberMaterials: ['Tire_Treads', 'Tire_Sidewall'],
    chromeMaterials: ['Chrome'],
    interiorSeatMaterials: ['Leather'],
    interiorTrimMaterials: ['Interior_Trim'],
    interiorScreenMaterials: [],
    doors: {
      left: { match: (name) => /^Left.?Door/i.test(name), hinge: [0.9, 0.6, 0.66], openAngle: -0.95 },
      right: { match: (name) => /^Right.?Door/i.test(name), hinge: [-0.9, 0.6, 0.66], openAngle: 0.95 }
    },
    interiorCameras: {
      driver: { pos: [0.38, 1.0, -0.36], target: [0.36, 0.86, 0.6] },
      center: { pos: [0.0, 1.0, -0.42], target: [0.0, 0.8, 0.6] },
      passenger: { pos: [-0.38, 1.0, -0.36], target: [-0.14, 0.86, 0.6] },
      seats: { pos: [0.0, 1.0, 0.22], target: [0.0, 0.62, -0.6] }
    },
    capabilities: { paint: true, finish: true, wheels: true, doors: true, headlights: true, interior: true, interiorCustomization: true }
  },
  '/models/cars/cadillac-escalade.glb': {
    label: 'Cadillac Escalade',
    attribution: {
      title: '2021 Cadillac Escalade',
      author: 'David_Holiday',
      license: 'CC-BY-4.0',
      source: 'https://sketchfab.com/3d-models/2021-cadillac-escalade-8330bdf5cbaf4e25a9031990ca8621de'
    },
    lamps: {
      front: { glow: ['LED_Light_Pipe.002', 'lights.001'], lens: ['Headlight_Glass'], at: [[0.8, 1.07, 2.46]] },
      rear: { lens: ['Tailights_Long', '0021_DarkRed', 'Brakelight_Glass'], at: [[0.86, 1.4, -2.42]] },
      pipes: [[0.62, 0.42, -2.66]]
    },
    roof: { above: 1.84, back: -2.3, front: 0.75 },
    paintMaterials: ['Radiant_Silver_Metallic'],
    wheelRimMaterials: ['WHL_Dark_Android1_001'],
    brakeRotorMaterials: ['Metal_Rotor_Txt.001'],
    caliperMaterials: [],
    headlightEmitMaterials: ['LED_Light_Pipe.002'],
    headlightGlassMaterials: ['Headlight_Glass'],
    taillightMaterials: ['Tailights_Long', 'Brakelight_Reflector'],
    glassMaterials: ['Windows_Glass_1'],
    tintedGlassOpacity: 0.38,
    rubberMaterials: ['Tires', 'Rubber_Black.001'],
    chromeMaterials: ['Chrome_Bright_004', 'Chrome_Bright.001', 'galvano_chrome', 'Paint_Galvano_Silver.001'],
    interiorSeatMaterials: ['Misc_Interior', 'Misc_Interior.001'],
    interiorTrimMaterials: ['wood', 'wood.001'],
    interiorScreenMaterials: ['FRONT_OLED_SCREEN', 'BACK_SCREEN_MAIN_MENU', 'Screens', 'front_hvac', 'REAR_HVAC'],
    doors: null,
    interiorCameras: {
      driver: { label: 'Driver Cockpit', pos: [0.44, 1.46, 0.22], target: [0.36, 1.38, 1.05] },
      center: { label: 'Center Console', pos: [0.0, 1.46, 0.16], target: [0.0, 1.35, 1.05] },
      passenger: { label: 'Co-Pilot View', pos: [-0.44, 1.46, 0.22], target: [-0.14, 1.38, 1.05] },
      seats: { pos: [0.0, 1.45, 0.72], target: [0.0, 1.08, -0.4] }
    },
    capabilities: {
      paint: true,
      finish: true,
      wheels: true,
      doors: false,
      headlights: true,
      interior: true,
      interiorCustomization: true
    }
  }
};

// Cars whose parts were all given the same names when they were prepared for the site.
const prepared = ({ label, by, title, id, front, rear, rearLens, pipes, roof, caliper = true }) => ({
  label,
  attribution: { title, author: by, license: 'CC-BY-4.0', source: `https://sketchfab.com/3d-models/${id}` },
  lamps: {
    front: { glow: ['av_lampWhite.front'], lens: ['av_lens.front'], at: [front] },
    rear: { lens: [rearLens], at: [rear] },
    pipes
  },
  roof,
  paintMaterials: ['paint'],
  wheelRimMaterials: ['rim'],
  brakeRotorMaterials: ['av_brakeDisc'],
  caliperMaterials: caliper ? ['av_caliper'] : [],
  headlightEmitMaterials: ['av_lampWhite.front'],
  headlightGlassMaterials: ['av_lens.front'],
  taillightMaterials: [rearLens],
  glassMaterials: ['av_window'],
  tintedGlassOpacity: 0.5,
  rubberMaterials: ['av_tire'],
  chromeMaterials: ['av_chrome'],
  interiorSeatMaterials: [],
  interiorTrimMaterials: [],
  doors: null,
  interiorCameras: null,
  capabilities: { paint: true, finish: true, wheels: true, doors: false, headlights: true, interior: false, interiorCustomization: false }
});

Object.assign(VEHICLE_MODEL_PROFILES, {
  '/models/cars/mclaren-720s.glb': prepared({
    label: 'McLaren 720S', title: "Mclaren 720s", by: "Andrew Deltoro", id: 'ac20678eb5fc451a98de7ae6b42e66c7',
    front: [0.72, 0.63, 1.68], rear: [0.6, 0.72, -2.1], rearLens: 'av_redPlastic.rear', pipes: [[0.17, 0.85, -2.05]],
    roof: { above: 1, back: -1, front: 0.6, materials: ['av_glossBlack'] }, caliper: false
  }),
  '/models/cars/lamborghini-aventador.glb': prepared({
    label: 'Lamborghini Aventador SVJ', title: "Lamborghini Aventador SVJ SDC ( FREE )", by: "SDC PERFORMANCE™️", id: '784e4656aca649cca55d6b18740a19b2',
    front: [0.72, 0.54, 1.9], rear: [0.67, 0.79, -2.2], rearLens: 'av_redPlastic.rear', pipes: [[0.17, 0.62, -2.3]],
    roof: { above: 1.03, back: -0.95, front: 0.5 }
  }),
  '/models/cars/porsche-taycan.glb': prepared({
    label: 'Porsche Taycan', title: "2019 porsche taycan", by: "David_Holiday", id: '010308f940c342ae919abc776dac13e9',
    front: [0.74, 0.73, 2.0], rear: [0.61, 0.88, -2.16], rearLens: 'av_redPlastic.rear', pipes: [[0.5, 0.3, -2.45]],
    roof: { above: 1.1, back: -1.3, front: 0.5, materials: ['av_glossBlack.roof'] }
  }),
  '/models/cars/land-rover-defender.glb': prepared({
    label: 'Land Rover Defender 110', title: "2021 Land Rover Defender 110", by: "David_Holiday", id: '26f042fcf1594890a529bfb41f0fae0d',
    front: [0.7, 1.0, 2.25], rear: [0.65, 1.06, -2.15], rearLens: 'av_redPlastic.rear', pipes: [[0.5, 0.4, -2.35]],
    roof: { above: 1.75, back: -2.2, front: 0.7 }, caliper: false
  }),
  '/models/cars/bmw-x5-m.glb': prepared({
    label: 'BMW X5 M', title: "2020 BMW X5 M Competition", by: "David_Holiday", id: '9b211d525797457e988c903f67d0b753',
    front: [0.77, 0.84, 2.15], rear: [0.72, 1.04, -2.25], rearLens: 'av_redLens.rear', pipes: [[0.55, 0.38, -2.4]],
    roof: { above: 1.62, back: -2.0, front: 0.45 }
  }),
  '/models/cars/chevrolet-camaro.glb': prepared({
    label: 'Chevrolet Camaro SS', title: "Chevrolet Camaro SS 2016", by: "David_Holiday", id: '52a8e833445142eebd6e0cae8b72cfc6',
    front: [0.7, 0.7, 2.08], rear: [0.53, 0.96, -2.2], rearLens: 'av_redLens.rear', pipes: [[0.6, 0.37, -2.22]],
    roof: { above: 1.28, back: -1.3, front: 0.4 }, caliper: false
  })
});

const GENERIC_PAINT_REGEX = /^(paint|car_?paint|body_?paint|body_?main|paintmaterial|exterior_?paint)/i;
const GENERIC_WHEEL_REGEX = /^(wheel_?rim|rim|alloy)/i;
const GENERIC_HEADLIGHT_REGEX = /^(headlight|ledlight|daylight|emis)/i;
const GENERIC_GLASS_REGEX = /^(glass|window|windshield)/i;
const GENERIC_RUBBER_REGEX = /^(tire|tyre|rubber)/i;
const GENERIC_SEAT_REGEX = /^(interior_?leather|seat_?leather|leather|seat)/i;
const GENERIC_TRIM_REGEX = /^(interior_?trim|trimmaterial|dash_?trim)/i;

export function getVehicleProfile(url, scene = null) {
  if (url && VEHICLE_MODEL_PROFILES[url]) {
    return VEHICLE_MODEL_PROFILES[url];
  }
  const profile = {
    label: 'Custom GLB',
    attribution: null,
    paintMaterials: [],
    wheelRimMaterials: [],
    brakeRotorMaterials: [],
    caliperMaterials: [],
    headlightEmitMaterials: [],
    headlightGlassMaterials: [],
    taillightMaterials: [],
    glassMaterials: [],
    tintedGlassOpacity: 0.4,
    rubberMaterials: [],
    chromeMaterials: [],
    interiorSeatMaterials: [],
    interiorTrimMaterials: [],
    doors: null,
    interiorCameras: null,
    capabilities: {
      paint: false,
      finish: false,
      wheels: false,
      doors: false,
      headlights: false,
      interior: false,
      interiorCustomization: false
    }
  };
  if (!scene) return profile;

  const seenMats = new Set();
  scene.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    mats.forEach((m) => {
      if (!m?.name || seenMats.has(m.name)) return;
      seenMats.add(m.name);
      if (GENERIC_PAINT_REGEX.test(m.name)) profile.paintMaterials.push(m.name);
      else if (GENERIC_WHEEL_REGEX.test(m.name)) profile.wheelRimMaterials.push(m.name);
      else if (GENERIC_HEADLIGHT_REGEX.test(m.name)) profile.headlightEmitMaterials.push(m.name);
      else if (GENERIC_GLASS_REGEX.test(m.name)) profile.glassMaterials.push(m.name);
      else if (GENERIC_RUBBER_REGEX.test(m.name)) profile.rubberMaterials.push(m.name);
      else if (GENERIC_SEAT_REGEX.test(m.name)) profile.interiorSeatMaterials.push(m.name);
      else if (GENERIC_TRIM_REGEX.test(m.name)) profile.interiorTrimMaterials.push(m.name);
    });
  });

  profile.capabilities.paint = profile.paintMaterials.length > 0;
  profile.capabilities.finish = profile.paintMaterials.length > 0;
  profile.capabilities.wheels = profile.wheelRimMaterials.length > 0;
  profile.capabilities.headlights = profile.headlightEmitMaterials.length > 0;
  profile.capabilities.interiorCustomization =
    profile.interiorSeatMaterials.length > 0 || profile.interiorTrimMaterials.length > 0;

  return profile;
}
