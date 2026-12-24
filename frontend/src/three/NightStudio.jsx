import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import * as THREE from 'three';

// A dark photo studio with a wet floor: strip lights shape the car and the floor mirrors it.
export const HORIZON = '#1a2126';

// Patchy gloss, like a freshly washed concrete floor.
function useWetFloor() {
  const texture = useMemo(() => {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#8c8c8c';
    ctx.fillRect(0, 0, size, size);
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    ctx.filter = 'blur(16px)';
    for (let i = 0; i < 90; i += 1) {
      const v = Math.round(60 + rnd() * 150);
      ctx.fillStyle = `rgba(${v}, ${v}, ${v}, 0.42)`;
      const x = rnd() * size;
      const y = rnd() * size;
      const r = 18 + rnd() * 60;
      // Draw wrapped copies so the texture tiles without seams.
      for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
        ctx.beginPath();
        ctx.ellipse(x + dx, y + dy, r, r * (0.4 + rnd() * 0.1), 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const t = new THREE.CanvasTexture(canvas);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(9, 9);
    return t;
  }, []);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

// Wet floors mirror more at shallow angles. The stock material only tints the floor with the
// reflection, so it washes out under bright lights; this adds it on top, as real gloss does.
const TINT = 'diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);';
function polish(material) {
  if (!material || material.userData.polished) return;
  material.userData.polished = true;
  const base = material.onBeforeCompile.bind(material);
  material.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    // The puddle pattern should repeat across the floor rather than stretch over all of it.
    shader.fragmentShader = shader.fragmentShader.replace('texture2D( roughnessMap, vUv )', 'texture2D(roughnessMap, vUv * 9.0)').replace(
      TINT,
      `float graze = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.5);
       totalEmissiveRadiance += newMerge.rgb * mixStrength * mix(0.16, 0.8, graze);`
    );
  };
  material.needsUpdate = true;
}

export function WetFloor({ lowPower }) {
  const wet = useWetFloor();
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.003, 0]}>
      <circleGeometry args={[45, 64]} />
      {lowPower ? (
        <meshStandardMaterial color="#060809" roughness={0.9} metalness={0} />
      ) : (
        <MeshReflectorMaterial
          ref={polish}
          color="#14181b"
          roughnessMap={wet}
          roughness={1}
          metalness={0}
          mirror={1}
          mixStrength={1}
          mixBlur={1.2}
          blur={[160, 50]}
          resolution={512}
          depthScale={0}
        />
      )}
    </mesh>
  );
}

// Soft glow behind the car, so its outline reads against the dark.
export function Backdrop() {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: { low: { value: new THREE.Color(HORIZON) }, high: { value: new THREE.Color('#030405') } },
        vertexShader: 'varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `varying vec3 vDir; uniform vec3 low; uniform vec3 high;
          float dither(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; }
          void main(){ float h = clamp(normalize(vDir).y, 0.0, 1.0); vec3 c = mix(low, high, 1.0 - exp(-h * 7.0)); gl_FragColor = vec4(c + dither(gl_FragCoord.xy) / 255.0, 1.0); }`
      }),
    []
  );
  useEffect(() => () => material.dispose(), [material]);
  return (
    <mesh material={material}>
      <sphereGeometry args={[44, 32, 24]} />
    </mesh>
  );
}

export function StudioLights({ lowPower, brightness = 1 }) {
  return (
    <Environment frames={1} resolution={lowPower ? 256 : 1024} environmentIntensity={brightness}>
      <color attach="background" args={['#040506']} />
      {/* One long softbox overhead and thin strips either side draw the car's shape in light. */}
      <Lightformer form="rect" intensity={3.2} scale={[1.5, 11, 1]} position={[0, 6, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={7} scale={[12, 0.28, 1]} position={[7, 2.7, 0]} rotation={[0, -Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={7} scale={[12, 0.28, 1]} position={[-7, 2.7, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={1.6} scale={[8, 2.2, 1]} position={[0, 2.6, -9]} color="#cfe2f2" />
      <Lightformer form="rect" intensity={1.6} scale={[8, 1.5, 1]} position={[0, 3.4, 9]} rotation={[0, Math.PI, 0]} />
      {/* Broad, dim panels beside the car light the wheels and lower doors. */}
      <Lightformer form="rect" intensity={0.55} scale={[16, 3.4, 1]} position={[12, 1.2, 0]} rotation={[0, -Math.PI / 2, 0]} color="#dfe8ef" />
      <Lightformer form="rect" intensity={0.55} scale={[16, 3.4, 1]} position={[-12, 1.2, 0]} rotation={[0, Math.PI / 2, 0]} color="#dfe8ef" />
      {/* Low fill, so the sills and wheels don't fall to pure black. */}
      <Lightformer form="rect" intensity={0.3} scale={[30, 30, 1]} position={[0, -5, 0]} rotation={[-Math.PI / 2, 0, 0]} />
    </Environment>
  );
}

// The floor mirror only sees layer 0. Parts that can't be seen in it (the cabin, lamp glass)
// move to layer 1, which only the main camera draws. That saves drawing them twice.
const NOT_REFLECTED = /interior|int[A-Z]|seat|fabric|binnana|numberplate|glass|window|carbottom|av_(leather|softPlastic|thread|seal|screen|castMetal|lens)/i;
export function LeanReflection() {
  const { scene, camera, raycaster, invalidate } = useThree();
  useEffect(() => {
    camera.layers.enable(1);
    raycaster.layers.enable(1);
    scene.traverse((o) => {
      const name = Array.isArray(o.material) ? o.material[0]?.name : o.material?.name;
      if (o.isMesh && NOT_REFLECTED.test(name || '')) o.layers.set(1);
    });
    invalidate();
  }, [scene, camera, raycaster, invalidate]);
  return null;
}

// Everything together, for the configurator.
export default function NightStudio({ lowPower, carKey, brightness = 1.55 }) {
  const { scene, invalidate } = useThree();
  useEffect(() => {
    scene.environmentIntensity = brightness;
    scene.environmentRotation.set(0, 0, 0);
    invalidate();
  }, [scene, brightness, invalidate]);
  return (
    <>
      <fog attach="fog" args={[HORIZON, 11, 34]} />
      <Backdrop />
      <StudioLights lowPower={lowPower} brightness={brightness} />
      <WetFloor lowPower={lowPower} />
      <LeanReflection key={carKey} />
    </>
  );
}
