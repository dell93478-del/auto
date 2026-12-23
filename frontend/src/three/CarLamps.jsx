import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

function gradient(draw, w = 128, h = 128) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext('2d'), w, h);
  return new THREE.CanvasTexture(canvas);
}

const glowTexture = () =>
  gradient((ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    [[0, 1], [0.07, 0.75], [0.2, 0.24], [0.5, 0.05], [1, 0]].forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });

const smokeTexture = () =>
  gradient((ctx, w) => {
    const g = ctx.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    [[0, 0.8], [0.35, 0.5], [0.7, 0.14], [1, 0]].forEach(([at, a]) => g.addColorStop(at, `rgba(255,255,255,${a})`));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
  });

// Light thrown on the ground ahead: narrow and bright at the car, wide and faint further out.
const poolTexture = () =>
  gradient((ctx, w, h) => {
    ctx.filter = 'blur(14px)';
    for (const x of [0.36, 0.64]) {
      const g = ctx.createLinearGradient(0, h, 0, 0);
      g.addColorStop(0.04, 'rgba(255,255,255,0)');
      g.addColorStop(0.16, 'rgba(255,255,255,.55)');
      g.addColorStop(0.92, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(w * (x - 0.05), h);
      ctx.lineTo(w * (x + 0.05), h);
      ctx.lineTo(w * (x + 0.24), 0);
      ctx.lineTo(w * (x - 0.24), 0);
      ctx.fill();
    }
  }, 256, 256);

const both = (points) => points.flatMap(([x, y, z]) => [[x, y, z], [-x, y, z]]);
const PUFFS = 16;

export default function CarLamps({ lamps, front, rear, on, dark, engine }) {
  const { camera, invalidate } = useThree();
  const glow = useMemo(glowTexture, []);
  const pool = useMemo(poolTexture, []);
  const haze = useMemo(smokeTexture, []);
  const [frontMat, rearMat] = useMemo(
    () => [0, 1].map(() => new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false, opacity: 0 })),
    [glow]
  );
  const smoke = useRef([]);
  const flames = useRef([]);
  const flash = useRef(0);
  const puffs = useMemo(() => Array.from({ length: PUFFS }, () => ({ age: 9, life: 1, x: 0, y: 0, z: 0, vx: 0, vz: 0, size: 0.2, strength: 0 })), []);
  const due = useRef(0);
  const look = useMemo(() => new THREE.Vector3(), []);
  const pipes = useMemo(() => both(lamps.pipes), [lamps]);

  useEffect(() => () => {
    [glow, pool, haze, frontMat, rearMat].forEach((x) => x.dispose());
  }, [glow, pool, haze, frontMat, rearMat]);
  useEffect(() => {
    frontMat.color.set(front.beam);
    rearMat.color.set(rear.glow);
    invalidate();
  }, [front, rear, on, dark, frontMat, rearMat, invalidate]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    // Lamps are bright when they face you and fade as you walk round the car.
    look.copy(camera.position).normalize();
    frontMat.opacity = Math.max(0, look.z) ** 1.3 * (dark ? 0.95 : 0.6);
    rearMat.opacity = Math.max(0, -look.z) ** 1.3 * Math.min(1, 0.3 * rear.power);

    const live = engine?.current;
    if (!live) return;
    const burning = live.running && !live.electric;
    if (burning) {
      due.current -= dt * (5 + 11 * live.throttle);
      if (due.current <= 0) {
        due.current = 1;
        const p = puffs.reduce((a, b) => (a.age / a.life > b.age / b.life ? a : b));
        const [x, y, z] = pipes[Math.floor(Math.random() * pipes.length)];
        Object.assign(p, { age: 0, life: 0.9 + Math.random() * 0.7, x, y, z, vx: (Math.random() - 0.5) * 0.25, vz: -(0.5 + 1.6 * live.throttle), size: 0.12, strength: 0.4 + 0.25 * live.throttle });
      }
    }
    puffs.forEach((p, i) => {
      const sprite = smoke.current[i];
      if (!sprite) return;
      p.age += dt;
      const t = p.age / p.life;
      sprite.visible = t < 1;
      if (t >= 1) return;
      p.vz *= 1 - dt * 1.8;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.y += (0.16 + 0.4 * t) * dt;
      sprite.position.set(p.x, p.y, p.z);
      sprite.scale.setScalar(p.size + t * 1.15);
      sprite.material.opacity = p.strength * Math.min(1, t * 8) * (1 - t);
    });

    // Fuel burning off in the pipes, in time with the pops you hear.
    if (live.pop > 0.75) flash.current = 1;
    live.pop = 0;
    flash.current *= Math.exp(-dt * 26);
    flames.current.forEach((f) => {
      if (!f) return;
      f.visible = burning && flash.current > 0.06;
      f.material.opacity = flash.current;
      f.scale.setScalar(0.22 + 0.3 * flash.current);
    });
  });

  return (
    <group>
      {on && (
        <>
          {both(lamps.front.at).map((p) => <sprite key={p.join()} position={p} scale={dark ? 0.85 : 0.5} material={frontMat} />)}
          {both(lamps.rear.at).map((p) => <sprite key={p.join()} position={p} scale={dark ? 0.8 : 0.45} material={rearMat} />)}
          {dark && (
            <mesh position={[0, 0.008, lamps.front.at[0][2] + 2.5]} rotation={[-Math.PI / 2, 0, Math.PI]} renderOrder={2}>
              <planeGeometry args={[4.4, 5]} />
              <meshBasicMaterial map={pool} color={front.beam} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
            </mesh>
          )}
        </>
      )}
      {engine && puffs.map((_, i) => (
        <sprite key={i} ref={(el) => { smoke.current[i] = el; }} visible={false}>
          <spriteMaterial map={haze} color="#eef2f4" transparent depthWrite={false} opacity={0} />
        </sprite>
      ))}
      {engine && pipes.map((p, i) => (
        <sprite key={i} ref={(el) => { flames.current[i] = el; }} position={[p[0], p[1], p[2] - 0.06]} visible={false}>
          <spriteMaterial map={glow} color="#ff8a2a" blending={THREE.AdditiveBlending} transparent depthWrite={false} toneMapped={false} />
        </sprite>
      ))}
    </group>
  );
}
