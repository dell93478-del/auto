import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Power, Volume2, VolumeX } from 'lucide-react';
import { useCars } from '../hooks/useCars';
import { FALLBACK_CARS } from '../services/fallbackData';
import { preloadModel, resolveModelUrl, standIn } from '../three/modelUrl';
import { money } from '../config/site';
import {
  CALIPERS, FRONT_LIGHTS, PAINT_FINISHES, REAR_LIGHTS, WHEEL_FINISHES,
  defaultBuild, describeBuild, enginesFor, roofLabel, roofsFor, saveBuild
} from '../config/build';
import { ENGINES } from '../audio/engineSynth';
import { RECORDINGS } from '../audio/recordings';
import { useEngine } from '../audio/useEngine';
import { useRendered } from '../config/renders';
import RenderedCar from '../components/RenderedCar';
import Loading from '../components/Loading';
import PictureImage from '../components/PictureImage';
import RevCounter from '../components/RevCounter';

// This page always needs the viewer, so it starts downloading straight away.
const viewer = import('../three/CarViewer');
viewer.catch(() => {}); // shown by the page's own error message
const CarViewer = lazy(() => viewer);

const STEPS = [
  { id: 'paint', label: 'Paint', view: 'hero' },
  { id: 'front', label: 'Front lights', view: 'front' },
  { id: 'rear', label: 'Rear lights', view: 'rear' },
  { id: 'wheels', label: 'Wheels', view: 'wheel' },
  { id: 'roof', label: 'Roof', view: 'high' },
  { id: 'engine', label: 'Engine', view: 'hero' }
];

// Where to stand for each step, in degrees round from the nose.
const ANGLES = { paint: 40, front: 20, rear: 155, wheels: 65, roof: 125, engine: 40, done: 140 };

const cost = (price) => (price ? `+${money(price)}` : 'Included');

function Options({ label, options, value, onChange }) {
  return (
    <div className="build-options" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <label key={o.id} className="build-option">
          <input type="radio" name={label} checked={o.id === value} onChange={() => onChange(o.id)} />
          {o.swatch && <span className="swatch" style={{ background: o.swatch }} />}
          <span className="build-name">
            {o.label}
            {o.note && <small>{o.note}</small>}
          </span>
          <span className="num build-cost">{cost(o.price)}</span>
        </label>
      ))}
    </div>
  );
}

// Says plainly whether you're hearing a real car.
const heard = (sound) => {
  const rec = RECORDINGS[sound];
  if (!rec) return sound === 'electric' ? 'Computer-made electric hum.' : 'Computer-made sound.';
  if (rec.revs) return `Start and idle recorded from a real ${rec.car}, revs from a real ${rec.revs.car}.`;
  return rec.rev ? `Recorded from a real ${rec.car}.` : `Start and idle recorded from a real ${rec.car}. The revs are computer-made.`;
};

function EngineOption({ engine, checked, onChange }) {
  return (
    <label className="build-option">
      <input type="radio" name="Engine" checked={checked} onChange={onChange} />
      <span className="build-name">
        {engine.label}
        <small>{engine.original ? `Original. ${engine.note}` : engine.note}</small>
        <small className="num">
          {engine.horsepower} hp{engine.sprint ? `, 0–60 mph in ${engine.original ? '' : 'about '}${engine.sprint.toFixed(1)} sec` : ''}
        </small>
      </span>
      <span className="num build-cost">{cost(engine.price)}</span>
    </label>
  );
}

function Studio({ car, fleet, requested }) {
  const navigate = useNavigate();
  const has3D = Boolean(resolveModelUrl(car));
  const [live3D, setLive3D] = useState(false);
  const pictures = useRendered(car);
  const rendered = Boolean(pictures) && !live3D;
  const [build, setBuild] = useState(() => {
    const base = defaultBuild(car);
    const match = car.colors?.find((c) => c.hex.toLowerCase() === requested?.toLowerCase());
    return match ? { ...base, color: match.hex } : base;
  });
  const [step, setStep] = useState(0);
  const [focus, setFocus] = useState(null);
  const [profile, setProfile] = useState(null);
  const panel = useRef(null);
  const summary = useMemo(() => describeBuild(car, build), [car, build]);
  const { engine } = summary;
  const motor = useEngine(engine.sound);
  const { state, start, stop, setThrottle } = motor;
  const finished = step === STEPS.length;
  const on = state !== 'off';
  const set = (key) => (value) => setBuild((b) => ({ ...b, [key]: value }));

  const go = (next) => {
    if (on) stop();
    setStep(next);
    setFocus({ view: STEPS[next]?.view || 'exhaust' });
    panel.current?.scrollTo({ top: 0 });
    if (next === STEPS.length) saveBuild(car, summary);
  };

  // Hold the space bar to rev, unless it is already doing something else (a focused button or field).
  useEffect(() => {
    if (state !== 'running') return undefined;
    const press = (down) => (e) => {
      if (e.code !== 'Space' || (e.target.closest('a, button, input, select, textarea') && !e.target.closest('.rev'))) return;
      e.preventDefault();
      if (!e.repeat) setThrottle(down ? 1 : 0);
    };
    const release = () => setThrottle(0);
    const down = press(true);
    const up = press(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', release);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', release);
    };
  }, [state, setThrottle]);

  const onProfile = useCallback((p) => setProfile(p), []);
  const current = STEPS[step];
  const stepLabel = (s) => (s.id === 'roof' ? roofLabel(car) : s.label);
  const electric = engine.sound === 'electric';

  return (
    <div className="build">
      <div className={`build-stage ${!has3D && state === 'running' && !electric ? 'is-shaking' : ''}`}>
        {pictures === undefined ? (
          <div className="placeholder" style={{ height: '100%' }}>Loading the car</div>
        ) : rendered ? (
          <RenderedCar car={car} set={pictures} build={{ ...build, finish: build.finish || summary.paint?.finish }} angle={ANGLES[STEPS[step]?.id || 'done']} nudge={focus} shaking={state === 'running' && !electric} onLive={has3D ? () => setLive3D(true) : undefined} />
        ) : has3D ? (
          <Suspense fallback={<div className="placeholder" style={{ height: '100%' }}>Loading 3D view</div>}>
            <CarViewer
              car={car}
              selectedColor={build.color}
              height="100%"
              build={build}
              focus={focus}
              engine={motor.live}
              engineOn={on}
              onProfile={onProfile}
            />
          </Suspense>
        ) : (
          <>
            <PictureImage src={car.images?.[0]?.url} alt={car.name} sizes="(max-width: 1120px) 100vw, 70vw" loading="eager" />
            <p className="build-photo-note">We only have photos of this car, so your choices are saved but the picture stays the same.</p>
          </>
        )}
      </div>

      <section className="build-panel" aria-label="Customize">
        <div className="build-head">
          <h1>Customize</h1>
          <select className="input" aria-label="Car to customize" value={car.slug} onChange={(e) => navigate(`/configurator/${e.target.value}`)}>
            {fleet.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
          </select>
          {live3D && <button type="button" className="link small" style={{ justifySelf: 'start' }} onClick={() => setLive3D(false)}>Back to the realistic view</button>}
          {standIn(car) && !rendered && <p className="small muted">{standIn(car)}</p>}
          <nav className="build-steps" aria-label="Parts">
            {STEPS.map((s, i) => (
              <button type="button" key={s.id} aria-current={i === step ? 'step' : undefined} onClick={() => go(i)}>{stepLabel(s)}</button>
            ))}
          </nav>
        </div>

        <div className="build-body" ref={panel}>
          {finished ? (
            <>
              <h2>{state === 'running' ? 'It’s running' : `Your ${car.name} is ready`}</h2>
              {on ? (
                <RevCounter live={motor.live} redline={ENGINES[engine.sound].redline} />
              ) : (
                <dl className="build-list">
                  {summary.lines.map(([k, v, price]) => (
                    <div key={k}>
                      <dt>{k}</dt>
                      <dd>{v}{price > 0 && <small className="num">+{money(price)}</small>}</dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="small muted">{heard(engine.sound)}</p>
              {motor.failed && <p className="alert" role="alert">The sound couldn’t start in this browser. Reload the page and try again.</p>}
            </>
          ) : (
            <>
              <h2>{stepLabel(current)}</h2>
              {current.id === 'paint' && (
                <>
                  <Options label="Color" value={build.color} onChange={set('color')} options={(car.colors || []).map((c) => ({ id: c.hex, label: c.name, swatch: c.hex, price: 0 }))} />
                  <h3>Finish</h3>
                  <div className="chips">
                    {PAINT_FINISHES.map((f) => (
                      <button type="button" key={f.id} className="chip" aria-pressed={(build.finish || summary.paint?.finish) === f.id} onClick={() => set('finish')(f.id)}>{f.label}</button>
                    ))}
                  </div>
                </>
              )}
              {current.id === 'front' && (
                <>
                  <Options label="Front lights" value={build.front} onChange={set('front')} options={FRONT_LIGHTS.map((l) => ({ ...l, swatch: l.dark ? '#1b1d20' : l.beam }))} />
                  <p className="small muted">Blue, yellow and smoked lights aren’t road-legal everywhere. We’ll check the rules for your area with you.</p>
                </>
              )}
              {current.id === 'rear' && (
                <Options label="Rear lights" value={build.rear} onChange={set('rear')} options={REAR_LIGHTS.map((l) => ({ ...l, swatch: l.lens || '#a50b0d' }))} />
              )}
              {current.id === 'wheels' && (
                <>
                  <Options label="Wheels" value={build.wheel} onChange={set('wheel')} options={WHEEL_FINISHES.map((w) => ({ ...w, swatch: w.hex, price: w.id === defaultBuild(car).wheel ? 0 : w.price }))} />
                  {(rendered ? pictures.calipers : !has3D || profile?.caliperMaterials?.length > 0) && (
                    <>
                      <h3>Brake calipers</h3>
                      <Options label="Brake calipers" value={build.caliper} onChange={set('caliper')} options={CALIPERS.map((c) => ({ ...c, swatch: c.hex || c.swatch }))} />
                    </>
                  )}
                </>
              )}
              {current.id === 'roof' && (
                <Options label={roofLabel(car)} value={build.roof} onChange={set('roof')} options={roofsFor(car).map((r) => ({ ...r, swatch: r.hex || r.swatch }))} />
              )}
              {current.id === 'engine' && (
                <div className="build-options" role="radiogroup" aria-label="Engine">
                  {enginesFor(car).map((e) => <EngineOption key={e.id} engine={e} checked={e.id === build.engine} onChange={() => set('engine')(e.id)} />)}
                </div>
              )}
            </>
          )}
        </div>

        <div className="build-foot">
          <div className="build-total">
            <span>{summary.extras ? 'Your price' : 'Price'}</span>
            <strong className="num" aria-live="polite">{money(summary.total)}</strong>
          </div>
          {!finished && (
            <div className="build-actions">
              {step > 0 && <button type="button" className="btn btn-outline" onClick={() => go(step - 1)}>Back</button>}
              <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>
                {step === STEPS.length - 1 ? 'Finish' : `Next: ${stepLabel(STEPS[step + 1]).toLowerCase()}`}
              </button>
            </div>
          )}
          {finished && state !== 'running' && (
            <>
              <button type="button" className="btn btn-start" disabled={state === 'cranking'} onClick={start}>
                <Power size={20} /> {state === 'cranking' ? 'Starting' : 'Start the engine'}
              </button>
              <p className="small muted">{electric ? 'Electric cars only hum. For a loud exhaust, swap the engine.' : 'This is loud. Turn your volume down first if you need to.'}</p>
              <Link to={`/booking?car=${car.id}&color=${encodeURIComponent(build.color)}`} className="btn btn-outline btn-block">Book a test drive</Link>
            </>
          )}
          {finished && state === 'running' && (
            <>
              <button
                type="button"
                className="btn btn-start rev"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setThrottle(1);
                }}
                onPointerUp={() => setThrottle(0)}
                onPointerCancel={() => setThrottle(0)}
                onContextMenu={(e) => e.preventDefault()}
              >
                Hold to rev
              </button>
              <p className="small muted hide-touch">Or hold the space bar.</p>
              <div className="build-actions">
                <button type="button" className="btn btn-outline" onClick={() => motor.setMuted((m) => !m)}>
                  {motor.muted ? <VolumeX size={18} /> : <Volume2 size={18} />} {motor.muted ? 'Sound on' : 'Mute'}
                </button>
                <button type="button" className="btn btn-outline" onClick={stop}>Turn off</button>
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

export default function Configurator() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { cars, loading } = useCars();
  const fleet = cars.length ? cars : FALLBACK_CARS;
  const wanted = fleet.find((c) => c.id === id || c.slug === id);
  const car = wanted || fleet[0];
  const waiting = loading && (!cars.length || (id && !wanted));
  useEffect(() => {
    if (!waiting) preloadModel(car);
  }, [car, waiting]);

  if (waiting) return <Loading label="Loading your car" />;
  if (!car) return null;
  // A different car starts a fresh build.
  return <Studio key={car.id} car={car} fleet={fleet} requested={params.get('color')} />;
}
