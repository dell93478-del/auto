import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const vertexShader = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// A jet of burning fuel: blue at the pipe, then white-yellow, orange and red, torn up by moving noise.
const fragmentShader = `
varying vec2 vUv;
uniform float level, time, seed, electric;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
void main() {
  float t = vUv.x, side = vUv.y * 2.0 - 1.0;
  vec2 q = vec2(t * 3.5 - time * 11.0, side * 1.6 + seed);
  float n = noise(q) * 0.65 + noise(q * 2.3) * 0.35 - 0.5;
  float width = 0.62 * pow(max(1.0 - t, 0.0), 0.65) * (0.42 + 1.5 * t);
  float body = 1.0 - smoothstep(0.1, 1.0, abs(side + n * 0.9 * t) / max(width, 0.001));
  float heat = body * (1.0 - smoothstep(0.45, 0.95, t + n * 0.7)) * (1.3 - 0.75 * t);
  vec3 color = mix(vec3(0.95, 0.1, 0.01), vec3(1.0, 0.4, 0.04), smoothstep(0.08, 0.42, heat));
  color = mix(color, vec3(1.0, 0.86, 0.5), smoothstep(0.5, 1.0, heat));
  color = mix(color, vec3(0.2, 0.42, 1.0), (1.0 - smoothstep(0.02, 0.16, t)) * 0.65);
  vec3 volt = mix(vec3(0.12, 0.1, 0.95), vec3(0.1, 0.55, 1.0), smoothstep(0.08, 0.42, heat));
  volt = mix(volt, vec3(0.75, 0.95, 1.0), smoothstep(0.5, 1.0, heat));
  color = mix(color, volt, electric);
  float a = smoothstep(0.02, 0.35, heat) * min(level * 1.3, 1.0);
  gl_FragColor = vec4(color * a * 1.45, a * 0.85);
  #include <colorspace_fragment>
}`;

// Three crossed sheets, one meter long, pointing backwards from the pipe.
function jetGeometry() {
  const position = [];
  const uv = [];
  const index = [];
  for (let i = 0; i < 3; i += 1) {
    const a = (i * Math.PI) / 3;
    const [x, y] = [Math.cos(a) * 0.5, Math.sin(a) * 0.5];
    position.push(-x, -y, 0, x, y, 0, -x, -y, -1, x, y, -1);
    uv.push(0, 0, 0, 1, 1, 0, 1, 1);
    index.push(...[0, 1, 2, 2, 1, 3].map((k) => k + i * 4));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

const SPARKS = 28;

export default function ExhaustFlames({ pipes, engine, glow }) {
  const jets = useRef([]);
  const cores = useRef([]);
  const ground = useRef();
  const heat = useRef({ level: 0, hold: 0 });
  // Some people are harmed by flashing light. If their device asks for less motion, the flame swells gently.
  const calm = useMemo(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches, []);
  const geometry = useMemo(jetGeometry, []);
  const materials = useMemo(
    () => pipes.map((_, i) => new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { level: { value: 0 }, time: { value: 0 }, seed: { value: i * 7.3 }, electric: { value: 0 } },
      side: THREE.DoubleSide,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      // Adds light, but also covers what's behind, so it shows against a bright background too.
      blending: THREE.CustomBlending,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneMinusSrcAlphaFactor
    })),
    [pipes]
  );
  const sparks = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SPARKS * 3).fill(-50), 3));
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(SPARKS * 3), 3));
    const m = new THREE.PointsMaterial({ map: glow, size: 0.075, vertexColors: true, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending });
    const points = new THREE.Points(g, m);
    points.frustumCulled = false;
    points.renderOrder = 5;
    return { points, list: Array.from({ length: SPARKS }, () => ({ age: 1, life: 1, p: [0, 0, 0], v: [0, 0, 0] })), next: 0 };
  }, [glow]);

  useEffect(() => () => {
    geometry.dispose();
    materials.forEach((m) => m.dispose());
  }, [geometry, materials]);
  useEffect(() => () => {
    sparks.points.geometry.dispose();
    sparks.points.material.dispose();
  }, [sparks]);

  useFrame(({ invalidate }, delta) => {
    const live = engine.current;
    const h = heat.current;
    const dt = Math.min(delta, 0.05);
    const burning = live.running;
    const revs = live.rpm / live.redline;
    // In time with the pops you hear. An electric motor has none, so its blue flame (just for show) fires as the revs drop.
    const popped = burning && (live.electric ? live.throttle < 0.5 && revs > 0.35 && Math.random() < dt * 9 : live.pop > 0.6);
    live.pop = 0;

    // Held near the top of the revs, the pipes keep burning.
    const holding = burning && live.throttle > 0.5 ? THREE.MathUtils.smoothstep(revs, 0.5, 0.8) * 0.62 : 0;
    h.hold += (holding - h.hold) * Math.min(1, dt * 7);
    if (popped) h.level = calm ? Math.min(0.7, h.level + dt * 3) : 1;
    else h.level *= Math.exp(-dt * (calm ? 2.5 : 6.5));
    if (!burning) h.hold *= 0.8;
    const power = Math.max(h.level, h.hold);

    pipes.forEach((pipe, i) => {
      const jet = jets.current[i];
      const core = cores.current[i];
      if (!jet || !core) return;
      const u = materials[i].uniforms;
      u.time.value = (u.time.value + dt * (calm ? 0.35 : 1)) % 500;
      u.level.value = power;
      u.electric.value = live.electric ? 1 : 0;
      core.material.color.set(live.electric ? '#3c8cff' : '#ff9a3c');
      const flicker = calm ? 1 : 0.88 + Math.random() * 0.24;
      jet.visible = power > 0.03;
      core.visible = jet.visible;
      jet.scale.set(0.34 + 0.24 * power, 0.34 + 0.24 * power, (0.25 + 0.9 * power) * flicker);
      core.scale.setScalar((0.35 + 0.75 * power) * flicker);
      core.material.opacity = Math.min(1, power * 1.1);

      if (popped && !calm) {
        for (let k = 0; k < 3; k += 1) {
          const s = sparks.list[sparks.next];
          sparks.next = (sparks.next + 1) % SPARKS;
          Object.assign(s, {
            age: 0,
            life: 0.35 + Math.random() * 0.5,
            p: [pipe[0], pipe[1], pipe[2] - 0.1],
            v: [(Math.random() - 0.5) * 1.5, 0.2 + Math.random() * 1.2, -(1.8 + Math.random() * 3)]
          });
        }
      }
    });
    if (ground.current) {
      ground.current.visible = power > 0.03;
      ground.current.material.opacity = 0.75 * power;
      ground.current.material.color.set(live.electric ? '#1f5cff' : '#ff6a18');
    }

    let flying = false;
    const { position, color } = sparks.points.geometry.attributes;
    sparks.list.forEach((s, i) => {
      s.age += dt;
      const left = Math.max(0, 1 - s.age / s.life);
      if (left > 0) flying = true;
      s.v[1] -= 4.5 * dt;
      s.p = s.p.map((x, k) => x + s.v[k] * dt);
      if (s.p[1] < 0.02) {
        s.p[1] = 0.02;
        s.v[1] *= -0.35;
      }
      position.setXYZ(i, ...(left > 0 ? s.p : [0, -50, 0]));
      if (live.electric) color.setXYZ(i, 0.35 * left ** 3, 1.1 * left * left, 2 * left);
      else color.setXYZ(i, 2 * left, 1.1 * left * left, 0.35 * left ** 3);
    });
    position.needsUpdate = true;
    color.needsUpdate = true;
    // Once the engine is off the view only draws when asked: keep going until everything has burned out.
    const lit = power > 0.03 || flying;
    if (lit || h.lit) invalidate();
    h.lit = lit;
  });

  return (
    <group>
      {pipes.map((p, i) => (
        <group key={i} position={p}>
          <mesh ref={(el) => { jets.current[i] = el; }} geometry={geometry} material={materials[i]} visible={false} renderOrder={4} />
          <sprite ref={(el) => { cores.current[i] = el; }} position={[0, 0, -0.08]} visible={false} renderOrder={4}>
            <spriteMaterial map={glow} color="#ff9a3c" blending={THREE.AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
          </sprite>
        </group>
      ))}
      <mesh ref={ground} position={[0, 0.012, pipes[0][2] - 0.55]} rotation={[-Math.PI / 2, 0, 0]} visible={false} renderOrder={3}>
        <planeGeometry args={[4.6, 3.4]} />
        <meshBasicMaterial map={glow} color="#ff6a18" transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
      <primitive object={sparks.points} />
    </group>
  );
}
