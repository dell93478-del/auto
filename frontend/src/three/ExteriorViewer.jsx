import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import {
  PAINT_FINISHES,
  WHEEL_FINISHES,
  INTERIOR_LEATHERS,
  INTERIOR_TRIMS,
  getVehicleProfile
} from './vehicleConfig';
import { CALIPERS, FRONT_LIGHTS, REAR_LIGHTS, ROOFS } from '../config/build';
import CarLamps from './CarLamps';
import { castsShadow, createPaint, createSurface, splitBrakeDiscs } from './materialLibrary';

export default function ExteriorViewer({
  modelUrl,
  paintColor = '#D71920',
  paintFinish = 'Metallic',
  wheelFinishId = 'alloy-silver',
  interiorLeatherId = 'cognac',
  interiorTrimId = 'carbon',
  caliperId = 'standard',
  frontLightId = 'white',
  rearLightId = 'red',
  roofId = 'standard',
  engine = null,
  darkScene = true,
  doorsOpen = false,
  headlightsOn = true,
  fromInside = false,
  heroIdleSpin = false,
  pointerOffset = null,
  reducedMotion = false,
  onPartClick,
  onBoundsReady,
  onProfileReady
}) {
  const { scene } = useGLTF(modelUrl);
  const { invalidate } = useThree();
  const rootGroupRef = useRef();
  const leftDoorPivotRef = useRef(null);
  const rightDoorPivotRef = useRef(null);

  // Clone scene + materials cleanly and configure world-matrix-preserved door pivots + bounds
  const {
    clonedScene,
    profile,
    bounds,
    materialsByName,
    leftPivot,
    rightPivot
  } = useMemo(() => {
    const copy = scene.clone(true);
    const prof = getVehicleProfile(modelUrl, copy);
    const matMap = new Map();
    const clonedMaterials = new Map();
    const paintSet = new Set(prof.paintMaterials);

    // Lamp materials are often shared by both ends of the car, so each end gets its own copy.
    const lampSet = new Set(prof.lamps ? [...prof.lamps.front.glow, ...prof.lamps.front.lens, ...prof.lamps.rear.lens].filter((n) => n.includes('@')).map((n) => n.split('@')[0]) : []);
    const spot = new THREE.Vector3();
    copy.updateMatrixWorld(true);

    copy.traverse((obj) => {
      if (!obj.isMesh) return;
      obj.castShadow = true;
      obj.receiveShadow = true;

      const handleMat = (m) => {
        if (!m) return m;
        let end = '';
        if (lampSet.has(m.name)) {
          obj.geometry.computeBoundingBox();
          const { z } = obj.geometry.boundingBox.getCenter(spot).applyMatrix4(obj.matrixWorld);
          end = z > 1 ? '@front' : z < -1 ? '@rear' : '@middle';
        }
        const key = m.uuid + end;
        if (clonedMaterials.has(key)) {
          return clonedMaterials.get(key);
        }
        const ownRoof = prof.roof?.materials?.includes(m.name);
        const nextMat = paintSet.has(m.name) || ownRoof ? createPaint(m, prof.roof) : createSurface(m, modelUrl);
        if (ownRoof) {
          nextMat.color.set('#050607');
          Object.assign(nextMat, { metalness: 0, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04 });
        }
        nextMat.userData.factoryColor = nextMat.color?.clone();
        nextMat.userData.factoryOpacity = nextMat.opacity;
        clonedMaterials.set(key, nextMat);
        if (end) matMap.set(m.name + end, [nextMat]);
        if (nextMat.name) {
          if (!matMap.has(nextMat.name)) matMap.set(nextMat.name, []);
          matMap.get(nextMat.name).push(nextMat);
        }
        return nextMat;
      };

      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map(handleMat);
      } else {
        obj.material = handleMat(obj.material);
      }
      obj.castShadow = castsShadow(Array.isArray(obj.material) ? obj.material[0] : obj.material);
    });

    copy.updateMatrixWorld(true);
    copy.traverse((obj) => obj.isMesh && splitBrakeDiscs(obj, modelUrl));

    // Ensure world matrices are current, then snap lowest point accurately onto y = 0 floor
    copy.updateMatrixWorld(true);
    const initialBox = new THREE.Box3().setFromObject(copy);
    if (Number.isFinite(initialBox.min.y) && Math.abs(initialBox.min.y) > 0.001) {
      copy.position.y -= initialBox.min.y;
      copy.updateMatrixWorld(true);
    }

    // Build door hinge pivots using THREE.Object3D.attach() to preserve world transforms
    let lPivot = null;
    let rPivot = null;
    if (prof.doors) {
      const lMeshes = [];
      const rMeshes = [];
      copy.traverse((obj) => {
        if (!obj.isMesh) return;
        const name = obj.name || '';
        const parentName = obj.parent?.name || '';
        if (prof.doors.left && (prof.doors.left.match(name) || prof.doors.left.match(parentName))) {
          lMeshes.push(obj);
        } else if (prof.doors.right && (prof.doors.right.match(name) || prof.doors.right.match(parentName))) {
          rMeshes.push(obj);
        }
      });

      if (prof.doors.left && lMeshes.length) {
        lPivot = new THREE.Group();
        lPivot.name = 'DoorPivotLeft';
        lPivot.position.set(...prof.doors.left.hinge);
        copy.add(lPivot);
        lPivot.updateMatrixWorld(true);
        lMeshes.forEach((m) => lPivot.attach(m));
      }
      if (prof.doors.right && rMeshes.length) {
        rPivot = new THREE.Group();
        rPivot.name = 'DoorPivotRight';
        rPivot.position.set(...prof.doors.right.hinge);
        copy.add(rPivot);
        rPivot.updateMatrixWorld(true);
        rMeshes.forEach((m) => rPivot.attach(m));
      }
    }

    copy.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(copy);
    const centerVec = new THREE.Vector3();
    const sizeVec = new THREE.Vector3();
    const sphere = new THREE.Sphere();
    box.getCenter(centerVec);
    box.getSize(sizeVec);
    box.getBoundingSphere(sphere);

    const computedBounds = {
      center: [centerVec.x, centerVec.y, centerVec.z],
      size: [sizeVec.x, sizeVec.y, sizeVec.z],
      radius: Number.isFinite(sphere.radius) && sphere.radius > 0.2 ? sphere.radius : 2.75
    };

    return {
      clonedScene: copy,
      profile: prof,
      bounds: computedBounds,
      materialsByName: matMap,
      leftPivot: lPivot,
      rightPivot: rPivot
    };
  }, [scene, modelUrl]);

  useEffect(() => {
    leftDoorPivotRef.current = leftPivot;
    rightDoorPivotRef.current = rightPivot;
  }, [leftPivot, rightPivot]);

  useEffect(() => {
    onBoundsReady?.(bounds);
    onProfileReady?.(profile);
  }, [bounds, profile, onBoundsReady, onProfileReady]);

  // Dispose cloned materials & geometries cleanly when unmounted or modelUrl changes
  useEffect(() => {
    return () => {
      clonedScene.traverse((obj) => {
        if (!obj.isMesh) return;
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => m?.dispose?.());
      });
    };
  }, [clonedScene]);

  // Update body paint & physical finish (layout effect: must run before the first frame)
  useLayoutEffect(() => {
    const finish = PAINT_FINISHES.find((f) => f.id === paintFinish) || PAINT_FINISHES[0];
    profile.paintMaterials.forEach((matName) => {
      const mats = materialsByName.get(matName) || [];
      mats.forEach((mat) => {
        mat.color.set(paintColor);
        mat.metalness = finish.metalness;
        mat.roughness = finish.roughness;
        // Red pigment under clear coat is deeper than its flat swatch, and only the coat on top is shiny.
        // Without this, sky and lamps wash the color out (red turns pink).
        const { r, g, b } = mat.color;
        const top = Math.max(r, g, b);
        if (r === top && r > 0.2) mat.color.setRGB(r, g * (g / top) ** 0.6, b * (b / top) ** 0.6);
        if ('specularIntensity' in mat) mat.specularIntensity = finish.clearcoat === 1 ? 0.2 : 1;
        if ('clearcoat' in mat) {
          mat.clearcoat = finish.clearcoat;
          mat.clearcoatRoughness = finish.clearcoatRoughness;
        }
        if ('iridescence' in mat) {
          mat.iridescence = finish.iridescence || 0;
        }
        mat.envMapIntensity = finish.envMapIntensity;
        mat.needsUpdate = true;
      });
    });
    invalidate();
  }, [paintColor, paintFinish, profile, materialsByName, invalidate]);

  // Update wheel rim finish (layout effect: must run before the first frame)
  useLayoutEffect(() => {
    const wheel = WHEEL_FINISHES.find((w) => w.id === wheelFinishId) || WHEEL_FINISHES[0];
    profile.wheelRimMaterials.forEach((matName) => {
      const mats = materialsByName.get(matName) || [];
      mats.forEach((mat) => {
        mat.color.set(wheel.hex);
        mat.metalness = wheel.metalness;
        mat.roughness = wheel.roughness;
        mat.envMapIntensity = 1.1;
        mat.needsUpdate = true;
      });
    });
    invalidate();
  }, [wheelFinishId, profile, materialsByName, invalidate]);

  // Update interior seats, trim & cockpit OLED screen materials (layout effect: must run before the first frame)
  useLayoutEffect(() => {
    const leather = INTERIOR_LEATHERS.find((l) => l.id === interiorLeatherId) || INTERIOR_LEATHERS[0];
    const trim = INTERIOR_TRIMS.find((t) => t.id === interiorTrimId) || INTERIOR_TRIMS[0];

    profile.interiorSeatMaterials.forEach((matName) => {
      (materialsByName.get(matName) || []).forEach((mat) => {
        mat.color.set(leather.hex);
        mat.roughness = leather.roughness;
        mat.metalness = 0;
        mat.needsUpdate = true;
      });
    });

    profile.interiorTrimMaterials.forEach((matName) => {
      (materialsByName.get(matName) || []).forEach((mat) => {
        mat.color.set(trim.hex);
        mat.metalness = trim.metalness;
        mat.roughness = trim.roughness;
        mat.needsUpdate = true;
      });
    });

    (profile.interiorScreenMaterials || []).forEach((matName) => {
      (materialsByName.get(matName) || []).forEach((mat) => {
        mat.color.set('#0b1017');
        if (!mat.emissive) mat.emissive = new THREE.Color('#142338');
        else mat.emissive.set('#142338');
        mat.emissiveIntensity = 0.42;
        mat.roughness = 0.14;
        mat.metalness = 0.28;
        mat.envMapIntensity = 0.35;
        mat.needsUpdate = true;
      });
    });
    invalidate();
  }, [interiorLeatherId, interiorTrimId, profile, materialsByName, invalidate]);

  // Looking out from the cabin, glass is nearly clear.
  useLayoutEffect(() => {
    materialsByName.forEach((mats) =>
      mats.forEach((mat) => {
        if (mat.userData.baseOpacity) mat.opacity = fromInside ? Math.min(0.1, mat.userData.baseOpacity) : mat.userData.baseOpacity;
      })
    );
    invalidate();
  }, [fromInside, materialsByName, invalidate]);

  const front = FRONT_LIGHTS.find((l) => l.id === frontLightId) || FRONT_LIGHTS[0];
  const rear = REAR_LIGHTS.find((l) => l.id === rearLightId) || REAR_LIGHTS[0];

  // Lamps: lens tint, and lit or not (layout effect: must run before the first frame)
  useLayoutEffect(() => {
    if (!profile.lamps) return;
    const each = (names, fn) => names.forEach((name) => (materialsByName.get(name) || []).forEach((mat) => fn(mat)));
    const light = (mat, color, power) => {
      if (!mat.emissive) return;
      mat.emissive.set(color);
      mat.emissiveIntensity = headlightsOn ? power : 0;
    };
    each(profile.lamps.front.glow, (mat) => light(mat, front.beam, 0.42));
    each(profile.lamps.front.lens, (mat) => {
      mat.color.copy(front.lens ? mat.color.clone().set(front.lens) : mat.userData.factoryColor);
      mat.opacity = front.dark ? 0.62 : front.lens ? 0.3 : mat.userData.factoryOpacity;
      light(mat, front.beam, front.dark ? 0 : front.lens ? 0.8 : 1.2);
    });
    each(profile.lamps.rear.lens, (mat) => {
      if (rear.lens) mat.color.set(rear.lens);
      else mat.color.copy(mat.userData.factoryColor);
      // A printed lamp lights up in the pattern of its own picture.
      if (mat.map && mat.emissiveMap !== mat.map) {
        mat.emissiveMap = mat.map;
        mat.needsUpdate = true;
      }
      light(mat, rear.glow, 0.3 * rear.power);
      if (!headlightsOn) mat.emissiveIntensity = 0.03;
    });
    invalidate();
  }, [headlightsOn, front, rear, profile, materialsByName, invalidate]);

  useLayoutEffect(() => {
    const caliper = CALIPERS.find((c) => c.id === caliperId);
    profile.caliperMaterials.forEach((name) =>
      (materialsByName.get(name) || []).forEach((mat) => {
        if (caliper?.hex) mat.color.set(caliper.hex);
        else mat.color.copy(mat.userData.factoryColor);
      })
    );
    invalidate();
  }, [caliperId, profile, materialsByName, invalidate]);

  // Roof: part of the paint on most cars, a glass panel on some.
  useLayoutEffect(() => {
    if (!profile.roof) return undefined;
    const roof = ROOFS.find((r) => r.id === roofId) || ROOFS[0];
    (profile.roof.materials || profile.paintMaterials).forEach((name) =>
      (materialsByName.get(name) || []).forEach((mat) => {
        const u = mat.userData.roof;
        u.roofOn.value = roof.hex ? 1 : 0;
        if (roof.hex) u.roofColor.value.set(roof.hex);
        u.roofSurface.value.set(roof.metalness || 0, roof.roughness || 0, roof.weave ? 1 : 0);
      })
    );
    const swapped = [];
    if (roof.hex && profile.roof.glass) {
      // Borrow the car's own roof-aware paint, set to cover the whole panel.
      const panel = createPaint({ name: 'roof-panel', side: THREE.DoubleSide, color: new THREE.Color(), normalScale: new THREE.Vector2(1, 1) }, { above: 0, back: -9, front: 9 });
      panel.color.set(roof.hex);
      panel.clearcoat = 1;
      panel.clearcoatRoughness = 0.03;
      panel.metalness = roof.metalness;
      panel.roughness = roof.roughness;
      const u = panel.userData.roof;
      u.roofOn.value = 1;
      u.roofColor.value.set(roof.hex);
      u.roofSurface.value.set(roof.metalness, roof.roughness, roof.weave ? 1 : 0);
      clonedScene.traverse((o) => {
        if (o.isMesh && (profile.roof.glass.test(o.name) || profile.roof.glass.test(o.parent?.name || ''))) {
          swapped.push([o, o.material, panel]);
          o.material = panel;
        }
      });
    }
    invalidate();
    return () => swapped.forEach(([o, original, panel]) => {
      o.material = original;
      panel.dispose();
    });
  }, [roofId, profile, materialsByName, clonedScene, invalidate]);

  useEffect(() => {
    invalidate();
  }, [doorsOpen, invalidate]);

  // Smooth door articulation and subtle hero pointer response
  useFrame((state, delta) => {
    const speed = reducedMotion ? 1 : 1 - Math.exp(-7 * Math.min(delta, 0.05));
    let needsMoreFrames = false;
    if (profile.doors) {
      if (leftDoorPivotRef.current && profile.doors.left) {
        const targetL = doorsOpen ? profile.doors.left.openAngle : 0;
        const nextL = THREE.MathUtils.lerp(leftDoorPivotRef.current.rotation.y, targetL, speed);
        leftDoorPivotRef.current.rotation.y = Math.abs(nextL - targetL) < 0.002 ? targetL : nextL;
        if (Math.abs(leftDoorPivotRef.current.rotation.y - targetL) >= 0.002) needsMoreFrames = true;
      }
      if (rightDoorPivotRef.current && profile.doors.right) {
        const targetR = doorsOpen ? profile.doors.right.openAngle : 0;
        const nextR = THREE.MathUtils.lerp(rightDoorPivotRef.current.rotation.y, targetR, speed);
        rightDoorPivotRef.current.rotation.y = Math.abs(nextR - targetR) < 0.002 ? targetR : nextR;
        if (Math.abs(rightDoorPivotRef.current.rotation.y - targetR) >= 0.002) needsMoreFrames = true;
      }
    }

    if (rootGroupRef.current && !reducedMotion) {
      const px = pointerOffset?.current?.x || 0;
      if (Math.abs(px) > 0.004) {
        const targetRotY = px * 0.14;
        rootGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          rootGroupRef.current.rotation.y,
          targetRotY,
          1 - Math.exp(-4 * Math.min(delta, 0.05))
        );
      } else if (heroIdleSpin) {
        rootGroupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.07;
      }
    }

    // A running engine rocks the body on its springs, more so with the throttle open.
    const live = engine?.current;
    if (live && rootGroupRef.current) {
      const shake = live.running && !live.electric && !reducedMotion ? 0.0009 + 0.0022 * live.throttle : 0;
      const t = state.clock.elapsedTime;
      rootGroupRef.current.position.y = shake * Math.sin(t * 61) * Math.sin(t * 17.3);
      const lean = shake ? 0.007 * live.throttle : 0;
      rootGroupRef.current.rotation.z += (lean - rootGroupRef.current.rotation.z) * Math.min(1, delta * 9);
    }

    if (needsMoreFrames) {
      state.invalidate();
    }
  });

  const handleSceneClick = (e) => {
    if (!onPartClick || e.delta > 4) return;
    e.stopPropagation();
    const objName = e.object?.name || e.object?.parent?.name || '';
    const matName = Array.isArray(e.object?.material)
      ? e.object.material[0]?.name || ''
      : e.object?.material?.name || '';

    if (profile.doors?.left?.match(objName)) onPartClick('door-left');
    else if (profile.doors?.right?.match(objName)) onPartClick('door-right');
    else if (profile.wheelRimMaterials.includes(matName)) onPartClick('wheel-fl');
    else if (profile.headlightEmitMaterials.includes(matName)) onPartClick('headlight');
    else if (
      profile.capabilities.interior &&
      (profile.interiorSeatMaterials.includes(matName) || profile.interiorTrimMaterials.includes(matName))
    ) {
      onPartClick('interior-seat');
    }
  };

  return (
    <group ref={rootGroupRef}>
      <primitive object={clonedScene} onClick={handleSceneClick} />
      {profile.lamps && !fromInside && <CarLamps lamps={profile.lamps} front={front} rear={rear} on={headlightsOn} dark={darkScene} engine={engine} />}
    </group>
  );
}
