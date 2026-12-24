import * as THREE from 'three';

// The car files lost most of their surface properties when they were exported (chrome, rubber and
// headlights can all share one flat plastic finish). These are physically based replacements,
// assigned to each part by its material name.
const SURFACES = {
  chrome: { color: '#e3e6e8', metalness: 1, roughness: 0.07 },
  darkChrome: { color: '#4a4e52', metalness: 1, roughness: 0.16 },
  brushedMetal: { color: '#b4b8bb', metalness: 1, roughness: 0.34 },
  castMetal: { color: '#55595c', metalness: 0.9, roughness: 0.58 },
  brakeDisc: { color: '#8f9396', metalness: 1, roughness: 0.36 },
  reflector: { color: '#c9ced2', metalness: 1, roughness: 0.2 },
  mirror: { color: '#f2f4f5', metalness: 1, roughness: 0.02 },
  glossBlack: { color: '#050607', metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 },
  satinBlack: { color: '#0e0f10', metalness: 0, roughness: 0.52 },
  matteBlack: { color: '#08090a', metalness: 0, roughness: 0.92, envMapIntensity: 0.5 },
  carbon: { color: '#0b0c0e', metalness: 0.25, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.06 },
  tire: { color: '#2b2c2e', metalness: 0, roughness: 0.82, envMapIntensity: 1.1, grain: [700, 0.16] },
  seal: { color: '#141516', metalness: 0, roughness: 0.78, envMapIntensity: 0.6 },
  caliper: { metalness: 0, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.08 },
  window: { color: '#0a0f12', metalness: 0, roughness: 0.02, opacity: 0.5, envMapIntensity: 1.5, glass: true },
  lens: { color: '#ffffff', metalness: 0, roughness: 0.02, opacity: 0.1, envMapIntensity: 1.6, glass: true },
  redLens: { color: '#5c0205', metalness: 0, roughness: 0.12, opacity: 0.82, clearcoat: 1, clearcoatRoughness: 0.03, glass: true },
  redPlastic: { color: '#6d0306', metalness: 0, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.03 },
  amberLens: { color: '#b34a00', metalness: 0, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03 },
  lampWhite: { color: '#f4f6f7', metalness: 0, roughness: 0.3 },
  softPlastic: { color: '#151618', metalness: 0, roughness: 0.7, envMapIntensity: 0.7, grain: [900, 0.05] },
  leather: { metalness: 0, roughness: 0.56, envMapIntensity: 0.8, grain: [620, 0.08], twoTone: true },
  fabric: { color: '#1b1c1f', metalness: 0, roughness: 0.95, envMapIntensity: 0.5, grain: [1100, 0.12], twoTone: true },
  headliner: { color: '#3a3b3d', metalness: 0, roughness: 0.95, envMapIntensity: 0.6, grain: [1200, 0.2] },
  wood: { metalness: 0, roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.2 },
  screen: { color: '#040506', metalness: 0, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 },
  thread: { color: '#2c2e30', metalness: 0, roughness: 0.8 },
  needle: { color: '#e2281f', metalness: 0, roughness: 0.5 },
  // Keeps the file's own texture and only corrects how the surface responds to light.
  printed: { metalness: 0, roughness: 0.45, keepColor: true }
};

const PARTS = {
  'porsche-911.glb': {
    full_black: 'matteBlack',
    plastic: 'satinBlack',
    silver: 'brushedMetal',
    license: 'printed',
    rubber: 'tire',
    'Material.001': 'caliper',
    window: 'window',
    glass: 'lens',
    lights: 'lens',
    cabin_leather: 'leather',
    cabin_dash: 'softPlastic',
    cabin_fabric: 'fabric',
    cabin_plastic: 'softPlastic',
    cabin_speaker: 'matteBlack',
    cabin_metal: 'brushedMetal',
    cabin_trim: 'carbon',
    cabin_stitch: 'thread',
    cabin_belt: 'seal',
    cabin_carpet: 'fabric',
    cabin_vent: 'satinBlack',
    cabin_glass: 'lens',
    cabin_mirror: 'mirror',
    cabin_needle: 'needle',
    cabin_gauges: 'printed',
    cabin_screen: 'printed'
  },
  'bmw-m5.glb': {
    bM_Glass_WindowFront_Low1: 'window',
    bM_Glass_WindowSurroundFront_Low1: 'glossBlack',
    bM_Opaque_PlasticRoughBlack_Max1: 'satinBlack',
    bM_Opaque_PlasticSmoothBlack_Max1: 'glossBlack',
    bM_CarPaint_Trim_PlasticSmoothBlack_Max1: 'glossBlack',
    bM_Opaque_RubberRough_Max1: 'seal',
    bM_CarPaint_Trim_CarbonA_Max1: 'carbon',
    bM_Opaque_PaintSolidBlack_Max1: 'satinBlack',
    bM_Chassis_Max1: 'matteBlack',
    bM_Interior_Max1: 'leather',
    bM_LightBucket_Max1: 'reflector',
    bM_LightGlassNormal_Clear_Low1: 'lens',
    bM_LightGlassNormal_OuterRed_Low1: 'redLens',
    bM_LightGlass_Red_Low1: 'redLens',
    bM_LightGlass_Orange_Low1: 'amberLens',
    bM_GrilleA_Max1: 'glossBlack',
    bM_Opaque_NickelRough_Max1: 'darkChrome',
    bM_Opaque_NickelSmooth_Max1: 'darkChrome',
    bM_Opaque_ChromeSmooth_Max1: 'chrome',
    bM_GlassOpaque_Mirror_Max1: 'mirror',
    BMW_M5CSRewardRecycled_2022_Wheel1A_3D_3DWheel1A_Material: 'tire',
    bM_Rim_Secondary_Max1: 'glossBlack'
  },
  'audi-etron-gt.glb': {
    'rubber.001': 'tire',
    'rubber.002': 'tire',
    'rubber.003': 'tire',
    Rubber: 'seal',
    DiskBlack: 'glossBlack',
    'DiskBlack.001': 'glossBlack',
    DiskMEtalLight: 'brakeDisc',
    'DiskMEtalLight.001': 'brakeDisc',
    'Material.001': 'redPlastic',
    CarBottom: 'matteBlack',
    'Body_plastic.001': 'satinBlack',
    intMetallDk: 'darkChrome',
    GlossyBlue: 'glossBlack',
    CarbonFiber: 'carbon',
    Carbon: 'carbon',
    ObgonOyna: 'mirror',
    GrayMetal: 'brushedMetal',
    InteriorBlack: 'softPlastic',
    '2022_Audi_RS_e-tron_GT_Material__2125663850.001': 'redPlastic',
    '2022_Audi_RS_e-tron_GT_Material__2125663848': 'glossBlack',
    '2022_Audi_RS_e-tron_GT_BrakeLights2': 'redPlastic',
    '2022_Audi_RS_e-tron_GT_Material__2125663843': 'satinBlack',
    Aluminum: 'brushedMetal',
    'intPlasticDkmatte.001': 'softPlastic',
    Chrome: 'chrome',
    TintedWindows: 'window',
    TintedWindows2: 'window',
    Windows: 'window',
    HeadlightsGlassEevee: 'lens',
    Binnana: 'glossBlack',
    WhiterMetal: 'brushedMetal',
    ColorHeadlightSide: 'glossBlack',
    HeadlightMetal: 'reflector',
    NumberPlate: 'printed',
    intFabricDk: 'fabric',
    intTexButtons: 'softPlastic',
    SeatLeather: 'leather',
    BrakeCaliper: 'caliper'
  },
  'mercedes-e-class.glb': {
    mat_chrome: 'chrome',
    mat_glass: 'window',
    mat_lights_glass: 'lens',
    mat_lights_glass2: 'redLens',
    mat_rubber: 'seal',
    mat_bottom: 'matteBlack',
    mat_plastic: 'satinBlack',
    mat_wheels: 'brushedMetal',
    mat_leather: 'leather'
  },
  'aston-db11.glb': {
    Painted_Black: 'glossBlack',
    Black: 'satinBlack',
    Aluminium: 'brushedMetal',
    Chassis: 'caliper',
    Black_Metal: 'castMetal',
    Dashboard_Put_any_color_you_want_even_le: 'leather',
    Leather: 'leather',
    Chrome: 'chrome',
    Glass: 'window',
    Dark_Metal: 'darkChrome',
    Tire_Treads: 'tire',
    Tire_Sidewall: 'tire',
    Lights_Glass: 'lens',
    Brake_Disc: 'brakeDisc',
    Headliner_any_color_you_want: 'headliner',
    Splitter: 'carbon',
    Rear_Lights_Housing: 'redPlastic',
    Brake_Lights: 'redPlastic',
    Taillights: 'redPlastic',
    Day_Lights: 'lampWhite',
    High_Beams: 'reflector',
    Low_Beams: 'reflector',
    Carpet: 'fabric',
    Alcantara: 'fabric',
    Mirror: 'mirror'
  },
  'cadillac-escalade.glb': {
    Chrome_Dark: 'darkChrome',
    Tires: 'tire',
    Chrome_Bright_004: 'chrome',
    'Chrome_Bright.001': 'chrome',
    galvano_chrome: 'chrome',
    'Paint_Galvano_Silver.001': 'brushedMetal',
    Metal_Steel_Stainless: 'brushedMetal',
    'Metal_Steel_Cast.001': 'castMetal',
    'Metal_Rotor_Txt.001': 'brakeDisc',
    spare_rim: 'darkChrome',
    Paint_Black_Gloss_003: 'glossBlack',
    'Paint_Black_Gloss.002': 'glossBlack',
    'paint_Black.001': 'glossBlack',
    'Plastic_Black_Smooth.001': 'satinBlack',
    'Plastic_Smoked.001': 'glossBlack',
    'Misc_Blackout.001': 'matteBlack',
    'Misc_Primer.002': 'matteBlack',
    'Rubber_Black.001': 'seal',
    Tailights_Long: 'redPlastic',
    Brakelight_Glass: 'redLens',
    Brakelight_Reflector: 'redLens',
    '0021_DarkRed': 'redPlastic',
    'Glass_Red_Tint.001': 'redPlastic',
    Glass_Red_Tint: 'redPlastic',
    'Glass_Amber.001': 'amberLens',
    'Material.002': 'amberLens',
    'mirrors.002': 'mirror',
    'headlight_metal.001': 'reflector',
    'front_lamps_etched.001': 'reflector',
    'lights.001': 'lampWhite',
    'combined_texture_maps.002': 'brushedMetal',
    'LED_Light_Pipe.002': 'lampWhite',
    Headlight_Glass: 'lens',
    Windows_Glass_1: 'window',
    Misc_Interior: 'leather',
    'Misc_Interior.001': 'leather',
    Fabric_Black_Speaker_Mesh: 'fabric',
    wood: 'wood',
    'wood.001': 'wood',
    FRONT_OLED_SCREEN: 'screen',
    BACK_SCREEN_MAIN_MENU: 'screen',
    Screens: 'screen',
    front_hvac: 'screen',
    REAR_HVAC: 'screen',
    material: 'printed'
  }
};

// Fine surface texture (leather grain, rubber, molded plastic) for models that have no texture maps.
// It fades out with distance, where it would only shimmer.
// These cabins are modeled in one material, so a leather color would also cover the dashboard,
// pillars and steering wheel. Like a real two-tone cabin, only the seats and lower doors take the
// color. Limits are in meters: how far forward, seat half-width, seat height, door height.
const LEATHER_ZONES = {
  'bmw-m5.glb': [0.2, 0.66, 1.275, 0.84],
  'audi-etron-gt.glb': [0.2, 0.66, 1.16, 0.84],
  'cadillac-escalade.glb': [0.42, 0.72, 1.75, 1.16]
};

function addGrain(material, [scale, strength], zone) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vGrainPos;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrainPos = (modelMatrix * vec4(position, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vGrainPos;
float grainHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float grainNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(grainHash(i), grainHash(i + vec3(1,0,0)), f.x), mix(grainHash(i + vec3(0,1,0)), grainHash(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(grainHash(i + vec3(0,0,1)), grainHash(i + vec3(1,0,1)), f.x), mix(grainHash(i + vec3(0,1,1)), grainHash(i + vec3(1,1,1)), f.x), f.y), f.z);
}`
      )
      .replace(
        '#include <color_fragment>',
        zone
          ? `#include <color_fragment>
{
  float ax = abs(vGrainPos.x);
  // Full width at the bolsters, narrower at headrest height so the pillars stay dark.
  float halfWidth = vGrainPos.y > ${(zone[2] - 0.24).toFixed(3)} ? ${(zone[1] - 0.15).toFixed(3)} : ${zone[1].toFixed(3)};
  bool seat = ax < halfWidth && vGrainPos.y < ${zone[2].toFixed(3)};
  bool door = vGrainPos.y < ${zone[3].toFixed(3)};
  if (vGrainPos.z > ${zone[0].toFixed(3)} || !(seat || door)) diffuseColor.rgb = vec3(0.012, 0.0125, 0.014);
}`
          : '#include <color_fragment>'
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
{
  vec3 gp = vGrainPos * ${scale.toFixed(1)};
  float gFade = 1.0 - smoothstep(0.35, 1.1, length(fwidth(gp)));
  if (gFade > 0.0) {
    float g0 = grainNoise(gp);
    vec3 gGrad = vec3(grainNoise(gp + vec3(0.35,0,0)), grainNoise(gp + vec3(0,0.35,0)), grainNoise(gp + vec3(0,0,0.35))) - g0;
    normal = normalize(normal - (viewMatrix * vec4(gGrad, 0.0)).xyz * ${(strength * 3).toFixed(3)} * gFade);
  }
}`
      );
  };
  material.customProgramCacheKey = () => `grain-${scale}-${strength}-${zone || ''}`;
}

const DISC_REACH = 0.9;
const fileName = (url = '') => url.split('/').pop();

// Lets the roof take its own finish. The car files have no separate roof, so the paint works out which
// part of the body it is by position and by facing upwards.
function addRoof(material, area) {
  const uniforms = {
    roofOn: { value: 0 },
    roofColor: { value: new THREE.Color() },
    roofSurface: { value: new THREE.Vector3() }, // metalness, roughness, weave
    roofArea: { value: new THREE.Vector3(area.above, area.back, area.front) }
  };
  material.userData.roof = uniforms;
  material.customProgramCacheKey = () => 'roof';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCarPos;\nvarying vec3 vCarUp;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvCarPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\nvCarUp = mat3(modelMatrix) * objectNormal;');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vCarPos;\nvarying vec3 vCarUp;\nuniform float roofOn;\nuniform vec3 roofColor;\nuniform vec3 roofSurface;\nuniform vec3 roofArea;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float roof = roofOn * step(roofArea.x, vCarPos.y) * step(roofArea.y, vCarPos.z) * step(vCarPos.z, roofArea.z) * smoothstep(0.42, 0.5, normalize(vCarUp).y);
        vec2 cell = vCarPos.xz * 95.0;
        // Twill weave: threads run over two and under two, stepping one along each row.
        float over = step(0.5, fract((floor(cell.x) + floor(cell.y)) * 0.25));
        float thread = mix(abs(fract(cell.x) - 0.5), abs(fract(cell.y) - 0.5), over);
        float weave = mix(0.35, 2.3, over) * (1.15 - thread);
        weave = mix(weave, 1.2, clamp(max(fwidth(cell.x), fwidth(cell.y)) * 1.1 - 0.2, 0.0, 1.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, roofColor * mix(1.0, weave, roofSurface.z), roof);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, roofSurface.y, roof);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, roofSurface.x, roof);');
  };
}

export function createPaint(source, roofArea) {
  // Two-layer paint: a colored base under a glossy clear coat. The finish is set by the viewer.
  const material = new THREE.MeshPhysicalMaterial({
    name: source.name,
    color: source.color?.clone(),
    normalMap: source.normalMap || null,
    normalScale: source.normalScale?.clone(),
    side: source.side
  });
  if (roofArea) addRoof(material, roofArea);
  return material;
}

export function createSurface(source, modelUrl) {
  // Newer models name each part after its surface, like "av_chrome" or "av_lens.front".
  const own = source.name.startsWith('av_') ? source.name.slice(3).split('.')[0] : null;
  const spec = SURFACES[own || PARTS[fileName(modelUrl)]?.[source.name]];
  if (!spec) return source.clone();

  const Material = spec.clearcoat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
  const material = new Material({
    name: source.name,
    color: spec.color || source.color?.clone(),
    map: spec.keepColor || source.name.includes('3DWheel') ? source.map : null,
    normalMap: source.normalMap || null,
    side: source.side,
    metalness: spec.metalness,
    roughness: spec.roughness,
    envMapIntensity: spec.envMapIntensity ?? 1
  });
  if (source.normalScale) material.normalScale.copy(source.normalScale);
  if (spec.clearcoat) {
    material.clearcoat = spec.clearcoat;
    material.clearcoatRoughness = spec.clearcoatRoughness;
  }
  if (spec.keepColor) {
    material.transparent = source.transparent;
    material.alphaTest = source.alphaTest;
  }
  if (spec.glass) {
    material.transparent = true;
    material.opacity = spec.opacity;
    material.depthWrite = false;
    // One side only: drawing both halves of a pane doubles its tint and reflections.
    material.side = THREE.FrontSide;
  }
  if (spec.grain) addGrain(material, spec.grain, spec.twoTone && LEATHER_ZONES[fileName(modelUrl)]);
  if (spec.glass) material.userData.baseOpacity = spec.opacity;
  return material;
}

// The Porsche's brake discs are modeled as part of the wheel, so they would take the wheel color.
// This gives every triangle that sits inboard of the spokes its own steel material.
export function splitBrakeDiscs(mesh, modelUrl) {
  if (fileName(modelUrl) !== 'porsche-911.glb' || mesh.material?.name !== 'wheel_rim_alloy') return;
  const geometry = mesh.geometry.clone();
  const index = geometry.index;
  const position = geometry.attributes.position;
  const v = new THREE.Vector3();
  const halfWidth = Math.max(...[0, 1].map((i) => Math.abs(new THREE.Box3().setFromObject(mesh)[i ? 'max' : 'min'].x)));

  // Group triangles into separate solid pieces, then judge each piece by its outermost point.
  const parent = new Int32Array(position.count).map((_, i) => i);
  const find = (a) => {
    while (parent[a] !== a) {
      parent[a] = parent[parent[a]];
      a = parent[a];
    }
    return a;
  };
  const seen = new Map();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i);
    const key = `${v.x.toFixed(4)},${v.y.toFixed(4)},${v.z.toFixed(4)}`;
    if (seen.has(key)) parent[find(i)] = find(seen.get(key));
    else seen.set(key, i);
  }
  for (let i = 0; i < index.count; i += 3) {
    parent[find(index.getX(i + 1))] = find(index.getX(i));
    parent[find(index.getX(i + 2))] = find(index.getX(i));
  }
  const reach = new Map();
  for (let i = 0; i < position.count; i += 1) {
    v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    const r = find(i);
    reach.set(r, Math.max(reach.get(r) || 0, Math.abs(v.x)));
  }
  const rim = [];
  const disc = [];
  for (let i = 0; i < index.count; i += 3) {
    const list = reach.get(find(index.getX(i))) < halfWidth * DISC_REACH ? disc : rim;
    list.push(index.getX(i), index.getX(i + 1), index.getX(i + 2));
  }
  if (!disc.length || !rim.length) return;
  geometry.setIndex([...rim, ...disc]);
  geometry.clearGroups();
  geometry.addGroup(0, rim.length, 0);
  geometry.addGroup(rim.length, disc.length, 1);
  mesh.geometry = geometry;
  const steel = new THREE.MeshStandardMaterial({ name: 'brake_disc', side: mesh.material.side, ...SURFACES.brakeDisc });
  mesh.material = [mesh.material, steel];
}

// Glass lets light through, so it should not cast a solid shadow.
export const castsShadow = (material) => !(material?.transparent && material.opacity < 0.6);
