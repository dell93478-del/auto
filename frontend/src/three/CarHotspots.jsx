import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';

// Wheels, doors and lights are the same on both sides, so their points move to the side being looked at.
// They hide when the camera is at the other end of the car. The cabin's point stays put.
function Spot({ position, children }) {
  const group = useRef(null);
  const box = useRef(null);
  const [x, y, z] = position;
  const cabin = Math.hypot(x, z) < 0.6;
  useFrame(({ camera, invalidate }) => {
    if (cabin || !box.current) return;
    const { x: cx, y: cy, z: cz } = camera.position;
    const at = group.current.position;
    // The small margin stops points jumping back and forth when the car is seen from straight ahead.
    if (at.x * cx < 0 && Math.abs(cx) > 0.3) {
      at.x = -at.x;
      invalidate();
    }
    const facing = (cx - at.x) * at.x + (cy - y) * 0.5 + (cz - z) * z > 0;
    box.current.style.visibility = facing ? 'visible' : 'hidden';
  });
  return (
    <group ref={group} position={position}>
      <Html center zIndexRange={[15, 0]}>
        <div ref={box}>{children}</div>
      </Html>
    </group>
  );
}

export default function CarHotspots({ hotspots = [], activeHotspotId, onSelectHotspot, visible = true }) {
  if (!visible || !hotspots.length) return null;

  return (
    <group>
      {hotspots.map((spot, i) => (
        <Spot key={spot.id} position={spot.position || [0, 0.8, 0]}>
          <button
            type="button"
            className={`hotspot ${activeHotspotId === spot.id ? 'is-active' : ''}`}
            aria-label={spot.label}
            onClick={(e) => {
              e.stopPropagation();
              onSelectHotspot(spot);
            }}
          >
            {i + 1}
            <span className="hotspot-label">{spot.label}</span>
          </button>
        </Spot>
      ))}
    </group>
  );
}
