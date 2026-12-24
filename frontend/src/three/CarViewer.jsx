import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { DoorOpen, Eye, Lightbulb, Maximize2, Minimize2, RotateCcw, RotateCw, X, ZoomIn, ZoomOut } from 'lucide-react';
import SceneEnvironment, { SCENES } from './SceneEnvironment';
import CameraControls, { EXTERIOR_CAMERA_PRESETS, INTERIOR_CAMERA_PRESETS } from './CameraControls';
import CarHotspots from './CarHotspots';
import ExteriorViewer from './ExteriorViewer';
import { StudioEffects } from './Effects';
import Prepare from './Prepare';
import SpeedGuard from './SpeedGuard';
import { WebGLErrorBoundary, isIntegratedGPU, isWebGLAvailable, isSoftwareOrMobileGPU } from './WebGLErrorBoundary';
import PictureImage from '../components/PictureImage';
import {
  PAINT_FINISHES,
  WHEEL_FINISHES,
  INTERIOR_LEATHERS,
  INTERIOR_TRIMS,
  getVehicleProfile,
  resolveModelUrl
} from './vehicleConfig';

function ViewerPhoto({ car, note }) {
  return (
    <>
      <PictureImage className="av-photo" src={car?.images?.[0]?.url} alt={car?.name || ''} sizes="(max-width: 1120px) 100vw, 70vw" loading="eager" />
      <p className="av-photo-bar">{note}</p>
    </>
  );
}

function RailToggle({ icon: Icon, label, on, onClick }) {
  return (
    <button type="button" className={`av-dock-btn ${on ? 'is-active' : ''}`} title={label} aria-label={label} aria-pressed={on} onClick={onClick}>
      <Icon size={17} />
    </button>
  );
}

function Swatches({ label, options, value, onChange }) {
  return (
    <div className="av-group" role="group" aria-label={label}>
      <span>{label}</span>
      <div>
        {options.map((o) => (
          <button
            type="button"
            key={o.id}
            className={`av-swatch ${value === o.id ? 'is-active' : ''}`}
            style={{ background: o.hex }}
            title={o.label}
            aria-label={o.label}
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default function CarViewer({
  car,
  selectedColor,
  onSelectColor,
  initialMode = 'exterior',
  height = '620px',
  minimalMode = false,
  // Choices made outside the viewer (the customizing studio). The viewer then shows no pickers of its own.
  build = null,
  focus = null,
  engine = null,
  engineOn = false,
  onProfile,
  defaultLighting = 'studio-dark'
}) {
  const containerRef = useRef(null);
  const model3D = car?.models3D?.[0] || {};
  const modelUrl = resolveModelUrl(car);
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  const colors = useMemo(
    () =>
      car?.colors?.length
        ? car.colors
        : [
            { name: 'Carmine Red', hex: '#D71920', finish: 'Gloss' },
            { name: 'Obsidian Black', hex: '#11141B', finish: 'Metallic' },
            { name: 'Champagne Gold', hex: '#C8A979', finish: 'Metallic' },
            { name: 'Alpine Pearl', hex: '#E5E7EB', finish: 'Pearl' }
          ],
    [car]
  );

  const activePaint = colors.find((c) => c.hex === selectedColor) || colors[0];
  const [paintFinishOverride, setPaintFinishOverride] = useState(null);
  const activeFinish = build?.finish || paintFinishOverride || activePaint?.finish || 'Metallic';

  const initialProfile = useMemo(() => getVehicleProfile(modelUrl), [modelUrl]);
  const [profile, setProfile] = useState(initialProfile);
  const [modelBounds, setModelBounds] = useState(null);
  // The car whose materials are prepared. Nothing is drawn before that, so the page never freezes.
  const [preparedUrl, setPreparedUrl] = useState(null);
  const ready = Boolean(modelBounds) && preparedUrl === modelUrl;

  const supportsInterior = Boolean(profile?.capabilities?.interior);
  const [viewMode, setViewMode] = useState(
    initialMode === 'interior' && supportsInterior ? 'interior' : 'exterior'
  );
  const [presetKey, setPresetKey] = useState(
    initialMode === 'interior' && supportsInterior ? 'driver' : 'hero'
  );
  const [presetNonce, setPresetNonce] = useState(0);
  const [lowPower, setLowPower] = useState(() => isSoftwareOrMobileGPU());
  // Laptop graphics draw the same car and place, without the extra screen effects.
  const lite = lowPower || isIntegratedGPU();
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [lightingMode, setLightingMode] = useState(defaultLighting);
  const [autoRotate, setAutoRotate] = useState(false);
  const [doorsOpen, setDoorsOpen] = useState(false);
  const [headlightsOn, setHeadlightsOn] = useState(true);
  const [showHotspots, setShowHotspots] = useState(!minimalMode && !build);
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [wheelFinishId, setWheelFinishId] = useState(() =>
    car?.slug === 'porsche-911-carrera' ? 'satin-gold' : WHEEL_FINISHES[0].id
  );
  const [interiorLeatherId, setInteriorLeatherId] = useState(INTERIOR_LEATHERS[0].id);
  const [interiorTrimId, setInteriorTrimId] = useState(INTERIOR_TRIMS[0].id);
  // Steps down on slower computers until the view moves smoothly: 2 = everything on, 0 = lightest.
  const [quality, setQuality] = useState(2);
  const [zoomCommand, setZoomCommand] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const updatePerfFlags = () => {
      setLowPower(isSoftwareOrMobileGPU());
      setReducedMotion(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    };
    updatePerfFlags();
    window.addEventListener('resize', updatePerfFlags);
    return () => window.removeEventListener('resize', updatePerfFlags);
  }, []);

  // The canvas can miss its first size measurement and then never start. Until it has loaded,
  // nudge it to measure again if it is still at the browser's default 300px width.
  useEffect(() => {
    if (modelBounds) return undefined;
    const timer = setInterval(() => {
      if (containerRef.current?.querySelector('canvas')?.width === 300) window.dispatchEvent(new Event('resize'));
    }, 250);
    return () => clearInterval(timer);
  }, [modelBounds]);

  // Reset per-car states cleanly when switching car
  useEffect(() => {
    const nextProf = getVehicleProfile(modelUrl);
    setProfile(nextProf);
    setModelBounds(null);
    setDoorsOpen(false);
    setActiveHotspot(null);
    setPaintFinishOverride(null);
    setWheelFinishId(car?.slug === 'porsche-911-carrera' ? 'satin-gold' : WHEEL_FINISHES[0].id);
    setLightingMode(defaultLighting);
    const canInterior = Boolean(nextProf?.capabilities?.interior);
    const nextMode = initialMode === 'interior' && canInterior ? 'interior' : 'exterior';
    setViewMode(nextMode);
    setPresetKey(nextMode === 'interior' ? 'driver' : 'hero');
    setPresetNonce((n) => n + 1);
  }, [car?.id, modelUrl, initialMode]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (!focus) return;
    setAutoRotate(false);
    setViewMode('exterior');
    setPresetKey(focus.view);
    setPresetNonce((n) => n + 1);
  }, [focus]);

  useEffect(() => {
    onProfile?.(modelBounds ? profile : null);
  }, [modelBounds, profile, onProfile]);

  const handleClearZoomCommand = useCallback(() => setZoomCommand(null), []);

  const handleToggleViewMode = useCallback(
    (mode) => {
      if (mode === viewMode) return;
      if (mode === 'interior' && !profile?.capabilities?.interior) return;
      setViewMode(mode);
      setActiveHotspot(null);
      setPresetKey(mode === 'interior' ? 'driver' : 'hero');
      setPresetNonce((n) => n + 1);
    },
    [profile, viewMode]
  );

  // Show the seats when their color changes: they can't be seen from the driver's view.
  const handleLeather = (id) => {
    setInteriorLeatherId(id);
    setPresetKey('seats');
    setPresetNonce((n) => n + 1);
  };

  const handleResetCamera = useCallback(() => {
    setAutoRotate(false);
    setPresetKey(viewMode === 'interior' ? 'driver' : 'hero');
    setPresetNonce((n) => n + 1);
  }, [viewMode]);

  const handleHotspotAction = useCallback(
    (spot) => {
      setActiveHotspot(spot);
      if ((spot.target === 'door-left' || spot.target === 'door-right') && profile?.capabilities?.doors) {
        setDoorsOpen((prev) => !prev);
        setPresetKey('hero');
        setPresetNonce((n) => n + 1);
      } else if (spot.target?.startsWith('wheel')) {
        setAutoRotate(false);
        setPresetKey('wheel');
        setPresetNonce((n) => n + 1);
      } else if (spot.target === 'headlight') {
        setAutoRotate(false);
        setPresetKey('front');
        setPresetNonce((n) => n + 1);
      } else if (spot.target === 'interior-seat' && profile?.capabilities?.interior && viewMode !== 'interior') {
        handleToggleViewMode('interior');
      }
    },
    [profile, viewMode, handleToggleViewMode]
  );

  const handlePartClick = useCallback(
    (part) => {
      if (viewMode === 'interior' && part === 'interior-seat') return;
      const matching = (model3D.hotspots || []).find((h) => h.target === part);
      if (matching) {
        handleHotspotAction(matching);
        return;
      }
      if (part.startsWith('door') && profile?.capabilities?.doors) setDoorsOpen((p) => !p);
      if (part === 'interior-seat' && profile?.capabilities?.interior) handleToggleViewMode('interior');
    },
    [model3D.hotspots, profile, viewMode, handleHotspotAction, handleToggleViewMode]
  );

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement && containerRef.current?.requestFullscreen) {
      try {
        await containerRef.current.requestFullscreen();
        return;
      } catch {
        // Fallback below
      }
    } else if (document.fullscreenElement && document.exitFullscreen) {
      try {
        await document.exitFullscreen();
        return;
      } catch {
        // Fallback below
      }
    }
    setIsFullscreen((v) => !v);
  };

  const supportedHotspots = useMemo(() => {
    return (model3D.hotspots || []).filter((hs) => {
      if ((hs.target === 'door-left' || hs.target === 'door-right') && !profile?.capabilities?.doors) {
        return false;
      }
      if (hs.target === 'interior-seat' && !profile?.capabilities?.interior) {
        return false;
      }
      return true;
    });
  }, [model3D.hotspots, profile]);

  const cameraPresets = Object.entries(
    viewMode === 'interior' ? INTERIOR_CAMERA_PRESETS : EXTERIOR_CAMERA_PRESETS
  ).filter(([key]) => viewMode !== 'interior' || profile?.interiorCameras?.[key]);

  const shellStyle = {
    position: isFullscreen ? 'fixed' : 'relative',
    inset: isFullscreen ? 0 : 'auto',
    zIndex: isFullscreen ? 140 : 1,
    width: '100%',
    height: isFullscreen ? '100vh' : height,
    minHeight: isFullscreen ? '100vh' : height === '100%' ? 0 : 440
  };

  if (!modelUrl || !webglOk) {
    return (
      <div ref={containerRef} className="av-viewer-shell" style={shellStyle}>
        <ViewerPhoto
          car={car}
          note={webglOk ? 'This car is shown in photos.' : 'Your browser can’t show the 3D view, so here’s a photo instead.'}
        />
      </div>
    );
  }

  const credit = profile?.attribution;

  return (
    <div style={{ height: height === '100%' ? '100%' : undefined, minWidth: 0 }}>
      <div ref={containerRef} className="av-viewer-shell" style={shellStyle}>
        <div className="av-viewer-topbar">
          {supportsInterior ? (
            <div className="av-seg" role="group" aria-label="View">
              {['exterior', 'interior'].map((mode) => (
                <button
                  type="button"
                  key={mode}
                  className={viewMode === mode ? 'is-active' : ''}
                  aria-pressed={viewMode === mode}
                  onClick={() => handleToggleViewMode(mode)}
                >
                  {mode === 'exterior' ? 'Exterior' : 'Interior'}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className="av-dock-btn" title="Reset view" aria-label="Reset view" onClick={handleResetCamera}>
              <RotateCcw size={17} />
            </button>
            <button
              type="button"
              className="av-dock-btn"
              title={isFullscreen ? 'Exit full screen' : 'Full screen'}
              aria-label={isFullscreen ? 'Exit full screen' : 'Full screen'}
              onClick={toggleFullscreen}
            >
              {isFullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}
            </button>
          </div>
        </div>

        <div className="av-viewer-rail">
          <button type="button" className="av-dock-btn" title="Zoom in" aria-label="Zoom in" onClick={() => setZoomCommand({ direction: 'in', id: Date.now() })}>
            <ZoomIn size={17} />
          </button>
          <button type="button" className="av-dock-btn" title="Zoom out" aria-label="Zoom out" onClick={() => setZoomCommand({ direction: 'out', id: Date.now() })}>
            <ZoomOut size={17} />
          </button>
          {viewMode === 'exterior' && (
            <>
              <RailToggle icon={RotateCw} label="Rotate automatically" on={autoRotate} onClick={() => setAutoRotate((v) => !v)} />
              {profile?.capabilities?.doors && (
                <RailToggle icon={DoorOpen} label={doorsOpen ? 'Close doors' : 'Open doors'} on={doorsOpen} onClick={() => setDoorsOpen((v) => !v)} />
              )}
              {profile?.capabilities?.headlights && (
                <RailToggle icon={Lightbulb} label="Headlights" on={headlightsOn} onClick={() => setHeadlightsOn((v) => !v)} />
              )}
              {supportedHotspots.length > 0 && !minimalMode && !build && (
                <RailToggle icon={Eye} label="Show feature points" on={showHotspots} onClick={() => setShowHotspots((v) => !v)} />
              )}
            </>
          )}
        </div>

        {activeHotspot && (
          <div className="av-note" role="status">
            <div className="bag-line">
              <h3 style={{ fontSize: '1rem' }}>{activeHotspot.label}</h3>
              <button type="button" aria-label="Close" onClick={() => setActiveHotspot(null)}><X size={17} /></button>
            </div>
            <p>{activeHotspot.detail}</p>
          </div>
        )}

        {!ready && (
          <div className="av-loading" role="status">
            <span className="spinner" />
            <span>Loading 3D view</span>
          </div>
        )}

        <WebGLErrorBoundary
          resetKey={modelUrl}
          fallback={<ViewerPhoto car={car} note="The 3D view couldn’t load, so here’s a photo instead." />}
        >
          <Canvas
            className="av-canvas"
            frameloop={!ready ? 'never' : engineOn || (autoRotate && viewMode !== 'interior' && !reducedMotion) ? 'always' : 'demand'}
            shadows={!lowPower}
            dpr={Math.min(window.devicePixelRatio || 1, lowPower ? 1.3 : (lite && height === '100%' ? [0.75, 0.9, 1] : [0.9, 1.1, 1.3])[quality])}
            camera={{ position: [4.2, 1.55, 4.35], fov: 40, near: 0.04, far: 120 }}
            gl={{
              antialias: lite,
              powerPreference: 'high-performance',
              // Neutral tone mapping keeps paint true to the swatch instead of washing it out.
              toneMapping: THREE.NeutralToneMapping,
              toneMappingExposure: 0.94
            }}
          >
            <Prepare when={modelBounds && modelUrl} onReady={setPreparedUrl} />
            <SpeedGuard onSlow={() => setQuality((q) => Math.max(0, q - 1))} />
            <Suspense fallback={null}>
              {/* Its own boundary, so the car stays on screen while a new scene loads. */}
              <Suspense fallback={null}>
              <SceneEnvironment
                lightingMode={lightingMode}
                showFloor={viewMode === 'exterior'}
                isInterior={viewMode === 'interior'}
                bounds={modelBounds}
                lowPower={lowPower}
                minimalMode={minimalMode}
              />
              </Suspense>
              <CameraControls
                viewMode={viewMode}
                presetKey={presetKey}
                presetNonce={presetNonce}
                modelBounds={modelBounds}
                interiorCameras={profile?.interiorCameras}
                autoRotate={autoRotate}
                reducedMotion={reducedMotion}
                zoomCommand={zoomCommand}
                onClearZoomCommand={handleClearZoomCommand}
              />
              <ExteriorViewer
                modelUrl={modelUrl}
                paintColor={activePaint?.hex}
                paintFinish={activeFinish}
                wheelFinishId={build?.wheel || wheelFinishId}
                caliperId={build?.caliper}
                frontLightId={build?.front}
                rearLightId={build?.rear}
                roofId={build?.roof}
                engine={engine}
                darkScene={lightingMode === 'studio-dark' || lightingMode === 'rooftop'}
                interiorLeatherId={interiorLeatherId}
                interiorTrimId={interiorTrimId}
                doorsOpen={doorsOpen}
                headlightsOn={headlightsOn}
                fromInside={viewMode === 'interior'}
                reducedMotion={reducedMotion}
                onPartClick={handlePartClick}
                onBoundsReady={setModelBounds}
                onProfileReady={setProfile}
              />
              {viewMode === 'exterior' && (
                <CarHotspots
                  hotspots={supportedHotspots}
                  activeHotspotId={activeHotspot?.id}
                  onSelectHotspot={handleHotspotAction}
                  visible={showHotspots}
                />
              )}
              {!lite && <StudioEffects isInterior={viewMode === 'interior'} shading={quality === 2} />}
            </Suspense>
          </Canvas>
        </WebGLErrorBoundary>

        <div className="av-viewer-dock">
          <div className="av-groups" hidden={Boolean(build) && viewMode === 'exterior'}>
            {viewMode === 'exterior' ? (
              <>
                {profile?.capabilities?.paint && !minimalMode && !build && (
                  <Swatches
                    label={`Paint: ${activePaint?.name}`}
                    options={colors.map((c) => ({ id: c.hex, hex: c.hex, label: c.name }))}
                    value={activePaint?.hex}
                    onChange={(hex) => {
                      setPaintFinishOverride(null);
                      onSelectColor?.(hex);
                    }}
                  />
                )}
                {profile?.capabilities?.finish && !minimalMode && !build && (
                  <div className="av-group">
                    <span>Finish</span>
                    <div>
                      <select aria-label="Paint finish" className="av-select" value={activeFinish} onChange={(e) => setPaintFinishOverride(e.target.value)}>
                        {PAINT_FINISHES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
                      </select>
                    </div>
                  </div>
                )}
                {profile?.capabilities?.wheels && !build && (
                  <Swatches label={`Wheels: ${WHEEL_FINISHES.find((w) => w.id === wheelFinishId)?.label}`} options={WHEEL_FINISHES} value={wheelFinishId} onChange={setWheelFinishId} />
                )}
              </>
            ) : (
              profile?.capabilities?.interiorCustomization && (
                <>
                  {profile.interiorCameras?.seats && <Swatches label={`Leather: ${INTERIOR_LEATHERS.find((l) => l.id === interiorLeatherId)?.label}`} options={INTERIOR_LEATHERS} value={interiorLeatherId} onChange={handleLeather} />}
                  {profile.interiorTrimMaterials?.length > 0 && <Swatches label={`Trim: ${INTERIOR_TRIMS.find((t) => t.id === interiorTrimId)?.label}`} options={INTERIOR_TRIMS} value={interiorTrimId} onChange={setInteriorTrimId} />}
                </>
              )
            )}
          </div>

          <div className="av-groups">
            <div className="av-group av-scroll">
              <span>View</span>
              <div>
                {cameraPresets.map(([key, p]) => (
                  <button
                    type="button"
                    key={key}
                    className={`av-tab ${presetKey === key ? 'is-active' : ''}`}
                    aria-pressed={presetKey === key}
                    onClick={() => {
                      setAutoRotate(false);
                      setPresetKey(key);
                      setPresetNonce((n) => n + 1);
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="av-group">
              <span>Scene</span>
              <div>
                <select aria-label="Scene" className="av-select" value={lightingMode} onChange={(e) => setLightingMode(e.target.value)}>
                  {SCENES.map((scene) => <option key={scene.id} value={scene.id}>{scene.label}</option>)}
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {credit && height !== '100%' && (
        <p className="credit">
          3D model: <a href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a> by {credit.author}, {credit.license}.{credit.cabin && <> Cabin: <a href={credit.cabin.source} target="_blank" rel="noreferrer">{credit.cabin.title}</a> by {credit.cabin.author}, {credit.cabin.license}, adapted.</>} Trim and year may differ from the car for sale.
        </p>
      )}
    </div>
  );
}
