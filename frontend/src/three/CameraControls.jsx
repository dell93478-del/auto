import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

export const EXTERIOR_CAMERA_PRESETS = {
  hero: { label: 'Three-quarter' },
  front: { label: 'Front' },
  rear: { label: 'Rear' },
  side: { label: 'Side' },
  top: { label: 'Top' },
  wheel: { label: 'Wheel' }
};

export const INTERIOR_CAMERA_PRESETS = {
  driver: { label: 'Driver' },
  center: { label: 'Center' },
  passenger: { label: 'Passenger' },
  seats: { label: 'Seats' }
};

const DEFAULT_BOUNDS = {
  center: [0, 0.72, 0],
  size: [2.1, 1.44, 4.9],
  radius: 2.75
};

function computeExteriorPreset(presetKey, bounds, aspect, heroFraming = false) {
  const b = bounds || DEFAULT_BOUNDS;
  const [cx, cy, cz] = b.center;
  const [w, h, l] = b.size;
  const fovRad = THREE.MathUtils.degToRad(heroFraming ? 36 : 40);
  // Fill the width of the view: step back as the view gets narrower so the car is never cropped.
  const aspectFactor = Math.min(1.7, 0.66 * Math.max(1, 1.62 / Math.max(aspect, 0.48)));
  const baseDist = (b.radius / Math.sin(fovRad / 2)) * aspectFactor;
  const clampedDist = THREE.MathUtils.clamp(baseDist, 4.1, 11.8);

  if (heroFraming && presetKey === 'hero') {
    // Frame vehicle to occupy ~68-78% of hero width on desktop with dramatic low 3/4 stance
    const dir = new THREE.Vector3(0.86, 0.17, 0.78).normalize();
    return {
      pos: [
        cx + dir.x * clampedDist * 0.95,
        Math.max(0.66, cy + dir.y * clampedDist * 0.65),
        cz + dir.z * clampedDist * 0.95
      ],
      target: [cx, cy - h * 0.04, cz]
    };
  }

  switch (presetKey) {
    case 'front':
      return {
        pos: [0.0, cy + h * 0.16, cz + l * 0.5 + clampedDist * 0.46],
        target: [cx, cy + h * 0.04, cz + l * 0.12]
      };
    case 'rear':
      return {
        pos: [-w * 0.35, cy + h * 0.24, cz - l * 0.5 - clampedDist * 0.46],
        target: [cx, cy + h * 0.05, cz - l * 0.1]
      };
    case 'exhaust': {
      const dir = new THREE.Vector3(-0.62, 0.14, -0.9).normalize();
      return { pos: [cx + dir.x * clampedDist, Math.max(0.7, cy + dir.y * clampedDist * 0.8), cz + dir.z * clampedDist], target: [cx, cy - h * 0.06, cz - l * 0.1] };
    }
    case 'high': {
      const dir = new THREE.Vector3(0.66, 0.62, 0.72).normalize();
      return { pos: [cx + dir.x * clampedDist, cy + dir.y * clampedDist, cz + dir.z * clampedDist], target: [cx, cy, cz] };
    }
    case 'side':
      return {
        pos: [cx + w * 0.5 + clampedDist * 0.72, cy + h * 0.14, cz + 0.08],
        target: [cx, cy, cz]
      };
    case 'top':
      return {
        pos: [cx, cy + clampedDist * 1.02, cz + 0.35],
        target: [cx, cy * 0.7, cz]
      };
    case 'wheel':
      return {
        pos: [cx + w * 0.5 + clampedDist * 0.34, Math.max(0.42, h * 0.32), cz + l * 0.33 + clampedDist * 0.18],
        target: [cx + w * 0.43, Math.max(0.32, h * 0.22), cz + l * 0.29]
      };
    case 'hero':
    default: {
      const dir = new THREE.Vector3(0.78, 0.17, 0.8).normalize();
      return {
        pos: [
          cx + dir.x * clampedDist,
          Math.max(0.75, cy + dir.y * clampedDist * 0.84),
          cz + dir.z * clampedDist
        ],
        target: [cx, aspect < 1 ? cy - h * 0.14 : cy - h * 0.04, cz]
      };
    }
  }
}

function computeInteriorPreset(presetKey, interiorCameras) {
  const cams = interiorCameras || {
    driver: { pos: [0.39, 1.12, -0.02], target: [0.38, 0.94, 0.9] },
    center: { pos: [0.0, 1.12, -0.08], target: [0.0, 0.88, 0.86] },
    passenger: { pos: [-0.39, 1.12, -0.02], target: [-0.14, 0.92, 0.9] }
  };
  const cfg = cams[presetKey] || cams.driver;
  const eye = new THREE.Vector3(...cfg.pos);
  const look = new THREE.Vector3(...cfg.target);
  const forward = look.clone().sub(eye).normalize();
  const orbitTarget = eye.clone().addScaledVector(forward, 0.08);
  return {
    pos: [eye.x, eye.y, eye.z],
    target: [orbitTarget.x, orbitTarget.y, orbitTarget.z]
  };
}

export default function CameraControls({
  viewMode = 'exterior',
  presetKey = 'hero',
  presetNonce = 0,
  modelBounds,
  interiorCameras,
  autoRotate = true,
  heroMode = false,
  reducedMotion = false,
  zoomCommand,
  onClearZoomCommand,
  onUserInteract
}) {
  const controlsRef = useRef();
  const { camera, size, invalidate } = useThree();
  const aspect = size.width / Math.max(size.height, 1);

  const desiredPos = useRef(new THREE.Vector3(4.2, 1.5, 4.4));
  const desiredTarget = useRef(new THREE.Vector3(0, 0.65, 0));
  const desiredFov = useRef(heroMode ? 36 : 40);
  const animating = useRef(false);
  const userInteracting = useRef(false);
  const prevModeRef = useRef(null);
  const arcFrom = useRef(new THREE.Spherical());
  const arcTo = useRef(new THREE.Spherical());
  const offset = useRef(new THREE.Vector3());

  const isInterior = viewMode === 'interior';
  const b = modelBounds || DEFAULT_BOUNDS;
  const minDist = isInterior ? 0.04 : Math.max(1.8, b.radius * 0.66);
  const maxDist = isInterior ? 0.14 : Math.max(7.5, b.radius * 3.1 * (aspect < 1 ? 1.35 : 1));

  const interiorTargetPreset = useMemo(
    () => (isInterior ? computeInteriorPreset(presetKey, interiorCameras) : null),
    [isInterior, presetKey, interiorCameras]
  );

  const exteriorTargetPreset = useMemo(
    () => (!isInterior ? computeExteriorPreset(presetKey, modelBounds, aspect, heroMode) : null),
    [isInterior, presetKey, modelBounds, aspect, heroMode]
  );

  const targetPreset = isInterior ? interiorTargetPreset : exteriorTargetPreset;

  useEffect(() => {
    if (!targetPreset) return;
    desiredPos.current.set(...targetPreset.pos);
    desiredTarget.current.set(...targetPreset.target);
    desiredFov.current = isInterior ? 62 : heroMode ? 36 : 40;

    // Snap cleanly on initial mount or when crossing between exterior <-> interior
    // so the camera never flies through solid body panels or clamps onto [0,0.65,0]
    const crossedMode = prevModeRef.current !== isInterior;
    prevModeRef.current = isInterior;

    if (reducedMotion || crossedMode) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      camera.fov = desiredFov.current;
      camera.updateProjectionMatrix();
      animating.current = false;
    } else {
      animating.current = true;
    }
    invalidate();
  }, [targetPreset, presetNonce, isInterior, heroMode, reducedMotion, camera, invalidate]);

  useEffect(() => {
    if (!zoomCommand || !controlsRef.current) return;
    if (isInterior) {
      // Preserve the user's current interior look direction; only animate FOV cleanly
      desiredFov.current = THREE.MathUtils.clamp(
        desiredFov.current + (zoomCommand.direction === 'in' ? -8 : 8),
        28,
        68
      );
      invalidate();
      onClearZoomCommand?.();
      return;
    }
    const ctrl = controlsRef.current;
    const offset = camera.position.clone().sub(ctrl.target);
    const factor = zoomCommand.direction === 'in' ? 0.8 : 1.24;
    offset.multiplyScalar(factor);
    offset.setLength(THREE.MathUtils.clamp(offset.length(), minDist, maxDist));
    desiredPos.current.copy(ctrl.target).add(offset);
    desiredTarget.current.copy(ctrl.target);
    animating.current = true;
    invalidate();
    onClearZoomCommand?.();
  }, [zoomCommand, camera, isInterior, minDist, maxDist, onClearZoomCommand, invalidate]);

  // Inside interior mode, wheel zooms FOV smoothly rather than resetting camera look direction
  useEffect(() => {
    const ctrl = controlsRef.current;
    if (!ctrl || !isInterior || heroMode) return undefined;
    const dom = ctrl.domElement;
    if (!dom) return undefined;
    const onWheel = (e) => {
      e.preventDefault();
      desiredFov.current = THREE.MathUtils.clamp(desiredFov.current + (e.deltaY > 0 ? 3.5 : -3.5), 28, 68);
      invalidate();
    };
    dom.addEventListener('wheel', onWheel, { passive: false });
    return () => dom.removeEventListener('wheel', onWheel);
  }, [isInterior, heroMode, invalidate]);

  useFrame((_, delta) => {
    const ctrl = controlsRef.current;
    if (!ctrl) return;
    const alpha = reducedMotion ? 1 : 1 - Math.exp(-6.5 * Math.min(delta, 0.05));
    let needsMore = false;

    if (animating.current && !userInteracting.current) {
      if (isInterior) {
        camera.position.lerp(desiredPos.current, alpha);
        ctrl.target.lerp(desiredTarget.current, alpha);
      } else {
        // Travel around the car, never through it.
        const from = arcFrom.current.setFromVector3(offset.current.subVectors(camera.position, ctrl.target));
        const to = arcTo.current.setFromVector3(offset.current.subVectors(desiredPos.current, desiredTarget.current));
        const turn = THREE.MathUtils.euclideanModulo(to.theta - from.theta + Math.PI, Math.PI * 2) - Math.PI;
        from.theta += turn * alpha;
        from.phi += (to.phi - from.phi) * alpha;
        // Keep a safe distance until the turn is nearly done, then move in.
        const clear = Math.abs(turn) > 0.5 ? Math.max(to.radius, b.radius * 1.75) : to.radius;
        from.radius += (clear - from.radius) * alpha;
        ctrl.target.lerp(desiredTarget.current, alpha);
        camera.position.setFromSpherical(from).add(ctrl.target);
      }
      if (Math.abs(camera.fov - desiredFov.current) > 0.08) {
        camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov.current, alpha);
        camera.updateProjectionMatrix();
      }
      if (
        camera.position.distanceTo(desiredPos.current) < 0.015 &&
        ctrl.target.distanceTo(desiredTarget.current) < 0.015 &&
        Math.abs(camera.fov - desiredFov.current) < 0.1
      ) {
        camera.position.copy(desiredPos.current);
        ctrl.target.copy(desiredTarget.current);
        camera.fov = desiredFov.current;
        camera.updateProjectionMatrix();
        animating.current = false;
      } else {
        needsMore = true;
      }
    } else if (Math.abs(camera.fov - desiredFov.current) > 0.08) {
      camera.fov = THREE.MathUtils.lerp(camera.fov, desiredFov.current, alpha);
      camera.updateProjectionMatrix();
      if (Math.abs(camera.fov - desiredFov.current) > 0.1) {
        needsMore = true;
      } else {
        camera.fov = desiredFov.current;
        camera.updateProjectionMatrix();
      }
    }

    ctrl.update();
    if (needsMore || (autoRotate && !isInterior && !reducedMotion && !userInteracting.current)) {
      invalidate();
    }
  });

  const handleControlsStart = useCallback(() => {
    userInteracting.current = true;
    animating.current = false;
    onUserInteract?.(true);
  }, [onUserInteract]);

  const handleControlsEnd = useCallback(() => {
    userInteracting.current = false;
    onUserInteract?.(false);
  }, [onUserInteract]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.075}
      enablePan={false}
      enableZoom={!isInterior && !heroMode}
      rotateSpeed={isInterior ? -0.45 : heroMode ? 0.55 : 0.72}
      zoomSpeed={0.85}
      autoRotate={Boolean(autoRotate && !isInterior && !reducedMotion && !userInteracting.current)}
      autoRotateSpeed={heroMode ? 0.45 : 0.85}
      minDistance={minDist}
      maxDistance={maxDist}
      minPolarAngle={isInterior ? 0.78 : heroMode ? 1.05 : 0.08}
      maxPolarAngle={isInterior ? 2.12 : Math.PI / 2 - 0.035}
      onStart={handleControlsStart}
      onEnd={handleControlsEnd}
    />
  );
}
