# 3D Interactions

- **360° Rotation:** Damped `OrbitControls` with optional turntable auto-rotate and glowing floor ring.
- **Zoom:** Scroll wheel, touch pinch, or right-rail `+` / `-` buttons clamped cleanly for exterior (`2.2–9.5`) and cabin (`0.15–1.2`).
- **Animated Doors:** `useFrame` lerp smoothly swings both left and right doors open (`0.85 rad`) when triggered by toolbar or hotspot click.
- **Camera Transitions:** Smooth exponential lerp between Exterior (`3/4 Hero`, `Side Profile`, `Front Grille`, `Rear Aero`, `Top Studio`, `Wheel Detail`) and Interior (`Driver Cockpit`, `Center Console`, `Co-Pilot View`).
