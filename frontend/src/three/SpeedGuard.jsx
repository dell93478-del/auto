import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const SAMPLE = 45; // frames to average
const SLOW = 1 / 28; // seconds per frame

// Calls onSlow when movement isn't smooth. These views stop drawing when nothing moves, so long gaps
// between frames mean "idle" (or a hidden tab), not "slow", and are ignored.
export default function SpeedGuard({ onSlow }) {
  const run = useRef({ time: 0, frames: 0 });
  useFrame((_, delta) => {
    const r = run.current;
    if (delta > 0.2) {
      r.time = 0;
      r.frames = 0;
      return;
    }
    r.time += delta;
    r.frames += 1;
    if (r.frames < SAMPLE) return;
    if (r.time / r.frames > SLOW) onSlow();
    r.time = 0;
    r.frames = 0;
  });
  return null;
}
