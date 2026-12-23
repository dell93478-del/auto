import { useEffect, useRef } from 'react';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';

// Soft contact shading in panel gaps, wheel arches and seat folds.
function ContactShading({ isInterior }) {
  const ref = useRef();
  useEffect(() => {
    // Glass is thin here; checking it separately would draw the whole car again every frame.
    if (!ref.current) return;
    ref.current.autoDetectTransparency = false;
    ref.current.configuration.transparencyAware = false;
  }, []);
  return <N8AO ref={ref} halfRes quality="performance" aoRadius={isInterior ? 0.18 : 0.45} distanceFalloff={isInterior ? 0.2 : 0.6} intensity={2.4} />;
}

// The configurator: contact shading, a hint of glow, smooth edges.
export function StudioEffects({ isInterior = false, shading = true }) {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {shading ? <ContactShading isInterior={isInterior} /> : <></>}
      <Bloom mipmapBlur levels={5} luminanceThreshold={1.05} luminanceSmoothing={0.25} intensity={0.28} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <SMAA />
    </EffectComposer>
  );
}
