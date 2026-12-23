import { useEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import { Environment, useTexture } from '@react-three/drei';
import { GroundedSkybox } from 'three/examples/jsm/objects/GroundedSkybox.js';
import * as THREE from 'three';

// Real locations, from 360° photographs by Greg Zaal (Poly Haven, CC0).
//   turn: which way the car faces in the photo, in degrees
//   eye: how high the photographer's camera was, in meters; sets the scale of the ground
//   sun: where the main light sits in the photo (0 to 1, left to right) and how high it is in degrees.
//        It is a little higher than in the photo, so shadows stay on the road rather than reaching the horizon.
export const PLACES = {
  'mountain-road': {
    label: 'Mountain road',
    turn: 154,
    eye: 1.7,
    light: 1.35,
    sun: { at: 0.6, height: 13, color: '#ffb469', strength: 3.6 },
    shadow: 0.62
  },
  rooftop: {
    label: 'Rooftop at dusk',
    turn: 148,
    eye: 1.75,
    light: 1.05,
    sun: { at: 0.58, height: 24, color: '#dfe6ff', strength: 1.1 },
    shadow: 0.5
  }
};

function Surroundings({ file, eye, turn }) {
  const photo = useTexture(file);
  const { invalidate } = useThree();
  const sky = useMemo(() => {
    photo.colorSpace = THREE.SRGBColorSpace;
    photo.anisotropy = 8;
    photo.needsUpdate = true;
    const mesh = new GroundedSkybox(photo, eye, 70, 96);
    mesh.position.y = eye - 0.012;
    mesh.rotation.y = turn;
    mesh.renderOrder = -10;
    mesh.material.fog = false;
    mesh.material.toneMapped = false;
    mesh.raycast = () => null;
    return mesh;
  }, [photo, eye, turn]);

  useEffect(() => {
    invalidate();
    return () => {
      sky.geometry.dispose();
      sky.material.dispose();
    };
  }, [sky, invalidate]);
  return <primitive object={sky} />;
}

function Sun({ sun, turn, castShadow }) {
  const position = useMemo(() => {
    // Same mapping three.js uses to wrap a 360° photo around the scene, then turned with it.
    const around = (sun.at - 0.5) * Math.PI * 2 - turn;
    const up = THREE.MathUtils.degToRad(sun.height);
    return [Math.cos(around) * Math.cos(up) * 18, Math.sin(up) * 18, Math.sin(around) * Math.cos(up) * 18];
  }, [sun, turn]);
  return (
    <directionalLight
      position={position}
      color={sun.color}
      intensity={sun.strength}
      castShadow={castShadow}
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-near={1}
      shadow-camera-far={40}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={5}
      shadow-camera-bottom={-5}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-radius={6}
    />
  );
}

export default function Place({ id, lowPower, isInterior }) {
  const place = PLACES[id];
  const turn = THREE.MathUtils.degToRad(place.turn);
  return (
    <>
      <Environment files={`/places/${id}.hdr`} environmentIntensity={place.light} environmentRotation={[0, turn, 0]} />
      <Surroundings file={`/places/${id}${lowPower ? '-small' : ''}.webp`} eye={place.eye} turn={turn} />
      <Sun sun={place.sun} turn={turn} castShadow={!lowPower && !isInterior} />
      {!lowPower && !isInterior && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <shadowMaterial opacity={place.shadow} color="#0a0806" transparent depthWrite={false} />
        </mesh>
      )}
    </>
  );
}
