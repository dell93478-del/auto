import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

const LONGEST = 15000; // ms: draw anyway if the graphics driver never reports back

// The first time a car is drawn, the graphics chip has to translate every material, which used to freeze
// the page for seconds. This starts that work in the background and says when it's done.
export default function Prepare({ when, onReady }) {
  const { gl, scene, camera, invalidate } = useThree();
  useEffect(() => {
    if (!when) return undefined;
    let timer;
    // Drawing to the screen and into the floor's mirror (or screen effects) need different versions.
    const mirror = new THREE.WebGLRenderTarget(4, 4);
    const started = performance.now();
    const check = () => {
      const waiting = gl.info.programs.some((p) => !p.isReady());
      if (waiting && performance.now() - started < LONGEST) {
        timer = setTimeout(check, 30);
        return;
      }
      onReady(when);
      invalidate();
    };
    const begin = () => {
      // The scenery lights the car, so the materials depend on it: let it arrive first.
      if (!scene.environment && performance.now() - started < LONGEST / 3) {
        timer = setTimeout(begin, 30);
        return;
      }
      const before = gl.getRenderTarget();
      try {
        gl.setRenderTarget(null);
        gl.compile(scene, camera);
        gl.setRenderTarget(mirror);
        gl.compile(scene, camera);
      } catch (err) {
        console.warn('Materials will be prepared while drawing instead.', err);
      }
      gl.setRenderTarget(before);
      check();
    };
    timer = setTimeout(begin, 0);
    return () => {
      clearTimeout(timer);
      mirror.dispose();
    };
  }, [when, gl, scene, camera, invalidate, onReady]);
  return null;
}
