import { useEffect, useMemo } from 'react';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';
import NightStudio from './NightStudio';
import Place, { PLACES } from './Place';

// Soft shadow under the car: a blurred footprint, dark at the tires and fading outwards.
function createShadowTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const box = (inset, blur, alpha) => {
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = `rgba(8, 11, 14, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(inset, inset, size - inset * 2, size - inset * 2, 46);
    ctx.fill();
  };
  box(100, 24, 0.5);
  box(112, 13, 0.6);
  return new THREE.CanvasTexture(canvas);
}

export function GroundShadow({ bounds }) {
  const texture = useMemo(createShadowTexture, []);
  useEffect(() => () => texture.dispose(), [texture]);
  const [cx, , cz] = bounds.center;
  const [w, , l] = bounds.size;
  // The footprint fills about 60% of the texture, so the plane is scaled up to match the car.
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[cx, 0.004, cz]} scale={[w * 1.6, l * 1.68, 1]} renderOrder={1}>
      <planeGeometry />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

export const LIGHTING_PRESETS = {
  'studio-dark': {
    label: 'Night studio',
    bg: '#050505',
    hdri: '/hdri/studio_small_09_1k.hdr',
    envIntensity: 0.5,
    ambient: 0.03,
    keyColor: '#f8f5ef',
    keyIntensity: 0.7,
    rimColor: '#e6ebee',
    rimIntensity: 0.9,
    fillColor: '#d9d2c5',
    fillIntensity: 0.1,
    floorColor: '#090909',
    reflectorMix: 0.34
  },
  'daylight-atrium': {
    label: 'Daylight',
    bg: '#dde2e7',
    hdri: '/hdri/studio_small_08_1k.hdr',
    envIntensity: 0.78,
    ambient: 0.05,
    keyColor: '#fffdf8',
    keyIntensity: 0.95,
    rimColor: '#f4f7fa',
    rimIntensity: 0.5,
    fillColor: '#eef2f6',
    fillIntensity: 0.2,
    floorColor: '#dad8d6',
    reflectorMix: 0.42
  }
};

// Everything the visitor can choose from, in menu order.
export const SCENES = [
  { id: 'studio-dark', label: 'Night studio' },
  ...Object.entries(PLACES).map(([id, p]) => ({ id, label: p.label })),
  { id: 'daylight-atrium', label: 'White studio' }
];

export default function SceneEnvironment({
  lightingMode = 'studio-dark',
  showFloor = true,
  isInterior = false,
  lowPower = false,
  minimalMode = false,
  bounds = null
}) {
  if (PLACES[lightingMode]) {
    return (
      <>
        <Place id={lightingMode} lowPower={lowPower} isInterior={isInterior} />
        {bounds && !isInterior && <GroundShadow bounds={bounds} />}
      </>
    );
  }

  if (lightingMode === 'studio-dark' && !isInterior) {
    return (
      <>
        <NightStudio lowPower={lowPower} carKey={bounds ? bounds.radius : 'loading'} />
        {bounds && <GroundShadow bounds={bounds} />}
      </>
    );
  }

  const preset = LIGHTING_PRESETS[lightingMode] || LIGHTING_PRESETS['daylight-atrium'];
  const rimTint = preset.rimColor;
  const floorRadius = 60;
  const useLightFloor = lowPower || minimalMode;

  return (
    <>
      <color attach="background" args={[preset.bg]} />
      <fog attach="fog" args={[preset.bg, 9, 26]} />

      <ambientLight intensity={isInterior ? 0.3 : preset.ambient} />
      <hemisphereLight
        args={[isInterior ? '#f4eee4' : preset.keyColor, '#121212', isInterior ? 0.55 : 0.16]}
      />

      <directionalLight
        position={[4.8, 7.6, 5.2]}
        intensity={preset.keyIntensity}
        color={preset.keyColor}
        castShadow={!lowPower}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={22}
        shadow-camera-left={-4.5}
        shadow-camera-right={4.5}
        shadow-camera-top={4.5}
        shadow-camera-bottom={-4.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-radius={5}
      />

      <directionalLight position={[-5.2, 4.2, -5.8]} intensity={preset.rimIntensity} color={rimTint} />

      <directionalLight position={[-4.2, 2.4, 5.5]} intensity={preset.fillIntensity} color={preset.fillColor} />

      <Environment
        frames={1}
        files={preset.hdri}
        resolution={lowPower ? 256 : 1024}
        environmentIntensity={isInterior ? (preset.envIntensity < 0.6 ? 1 : 0.6) : preset.envIntensity}
      >
        {/* Softboxes, placed the way a car photographer would: one overhead, a long strip down each side
            to draw a clean highlight along the body, and one low at the front. */}
        <Lightformer form="rect" intensity={1.9} color="#ffffff" scale={[3.2, 9, 1]} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={3.2} color={preset.keyColor} scale={[11, 0.7, 1]} position={[6.5, 3.4, 0]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2.6} color={rimTint} scale={[11, 0.7, 1]} position={[-6.5, 3.4, 0]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#ffffff" scale={[5, 1.2, 1]} position={[1.5, 2.2, 8]} rotation={[0, Math.PI, 0]} />
      </Environment>

      {showFloor && !isInterior && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]}>
            <circleGeometry args={[floorRadius, 72]} />
            {useLightFloor ? (
              <meshStandardMaterial color={preset.floorColor} roughness={1} metalness={0} />
            ) : (
              <MeshReflectorMaterial
                blur={[512, 256]}
                resolution={1024}
                mixBlur={1}
                mixStrength={preset.reflectorMix}
                mirror={0.35}
                roughness={1}
                metalness={0}
                depthScale={0}
                color={preset.floorColor}
              />
            )}
          </mesh>

          {bounds && <GroundShadow bounds={bounds} />}
        </group>
      )}
    </>
  );
}
