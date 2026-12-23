import { Html } from '@react-three/drei';

export default function CarHotspots({ hotspots = [], activeHotspotId, onSelectHotspot, visible = true }) {
  if (!visible || !hotspots.length) return null;

  return (
    <group>
      {hotspots.map((spot, i) => (
        <Html key={spot.id} position={spot.position || [0, 0.8, 0]} center zIndexRange={[15, 0]}>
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
          </button>
        </Html>
      ))}
    </group>
  );
}
