import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../../config/site';

const SLUG = 'aston-martin-db12-volante';
const COUNT = 60;
const FIRST = 0;
const STILL = 10; // the whole car, lit: shown on its own when the visitor prefers less motion
const url = (i, hd) => `/images/film/aston/${hd ? 'hd/' : ''}${String(i).padStart(2, '0')}.webp`;
// Every 8th picture first, then the ones between, so scrolling works before everything has loaded.
const ORDER = [...Array(COUNT).keys()].sort((a, b) => (a % 8 !== 0) - (b % 8 !== 0) || (a % 4 !== 0) - (b % 4 !== 0) || (a % 2 !== 0) - (b % 2 !== 0) || a - b);
const AHEAD = 4; // pictures kept ready on each side of the one shown

// Where the parts are while the car is apart, as shares of the picture's width and height.
const PARTS = [
  { label: '5.2L twin-turbo V12', x: 0.326, y: 0.459 },
  { label: 'Brakes behind every wheel', x: 0.43, y: 0.716 },
  { label: 'Swan-wing door', x: 0.632, y: 0.606 },
  { label: 'Trunk lid', x: 0.782, y: 0.33 }
];
const sceneAt = (p) => (p < 0.22 ? 'start' : p < 0.47 ? 'moving' : p < 0.71 ? 'apart' : p < 0.88 ? 'moving' : 'end');

// The homepage opening. Scrolling plays pictures rendered in advance (D:/Downloads/AUTOVERSE-render/scroll.py),
// so no 3D runs here.
export default function HomeFilm({ cars }) {
  const track = useRef(null);
  const canvas = useRef(null);
  const poster = useRef(null);
  const [still] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [scene, setScene] = useState('start');
  const car = cars.find((c) => c.slug === SLUG);

  useEffect(() => {
    if (still) return undefined;
    const stop = new AbortController();
    const el = canvas.current;
    const ctx = el.getContext('2d');
    // Full HD where the screen can show it; phones get the smaller set.
    const hd = el.clientWidth * window.devicePixelRatio > 1500;
    [el.width, el.height] = hd ? [1920, 1080] : [1280, 720];

    const files = []; // every picture as downloaded: about 6 MB in full HD, 2 MB on phones
    const ready = new Map(); // the few around the current one, unpacked. A full HD picture takes 8 MB of memory.
    let frame = 0;
    let shown = 0;
    let drawn = -1;

    const target = () => {
      const r = track.current.getBoundingClientRect();
      return Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
    };
    const nearest = (has, want) => {
      for (let d = 0; d < COUNT; d += 1) {
        if (has(want - d)) return want - d;
        if (has(want + d)) return want + d;
      }
      return -1;
    };
    const unpack = (i) => {
      if (!files[i] || ready.has(i)) return;
      ready.set(i, null);
      createImageBitmap(files[i])
        .then((picture) => {
          if (stop.signal.aborted || !ready.has(i)) picture.close();
          else {
            ready.set(i, picture);
            draw();
          }
        })
        .catch(() => ready.delete(i));
    };
    function draw() {
      const want = Math.round(shown * (COUNT - 1));
      ready.forEach((picture, i) => {
        if (Math.abs(i - want) <= AHEAD * 2 || i === drawn) return;
        picture?.close();
        ready.delete(i);
      });
      unpack(nearest((i) => files[i], want));
      for (let d = 1; d <= AHEAD; d += 1) {
        unpack(want + d);
        unpack(want - d);
      }
      const best = nearest((i) => ready.get(i), want);
      if (best < 0 || best === drawn) return;
      drawn = best;
      ctx.drawImage(ready.get(best), 0, 0, el.width, el.height);
    }
    const tick = () => {
      const to = target();
      shown += (to - shown) * 0.22;
      if (Math.abs(to - shown) < 0.002) shown = to;
      draw();
      setScene(sceneAt(shown));
      frame = shown === to ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // The opening picture is an ordinary image, so it appears first. The rest follow once it is there.
    const load = async () => {
      await poster.current.decode().catch(() => {});
      const queue = [...ORDER];
      const next = async () => {
        while (queue.length && !stop.signal.aborted) {
          const i = queue.shift();
          try {
            const res = await fetch(url(i, hd), { signal: stop.signal });
            if (!res.ok) continue;
            files[i] = await res.blob();
            wake();
          } catch {
            // A missing picture is skipped: the nearest one is shown instead.
          }
        }
      };
      await Promise.all([next(), next(), next(), next()]);
    };
    load();

    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      ready.forEach((picture) => picture?.close());
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [still]);

  const s = car?.specifications || {};
  const picture = still ? STILL : FIRST;

  return (
    <section ref={track} className={`film ${still ? 'is-still' : ''}`} aria-labelledby="hero-title">
      <div className="film-stage" data-scene={scene}>
        <div className="film-frame">
          <img
            ref={poster}
            src={url(picture)}
            srcSet={`${url(picture)} 1280w, ${url(picture, true)} 1920w`}
            sizes="(max-aspect-ratio: 1/1) 125vw, 100vw"
            alt="Red Aston Martin DB11 coupe in a dark studio"
            fetchpriority="high"
          />
          {!still && <canvas ref={canvas} aria-hidden="true" />}
          <ul className="film-parts">
            {PARTS.map((p) => (
              <li key={p.label} style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}><span>{p.label}</span></li>
            ))}
          </ul>
        </div>
        <div className="container film-copy">
          <div className="film-title">
            <p className="hero-brand">Aston Martin</p>
            <h1 id="hero-title">DB12 S Volante</h1>
          </div>
          <div className="film-foot">
            <div className="film-facts">
              {car && <p className="num">{s.horsepower} hp. 0–60 mph in {s.zeroToSixty}. From {money(car.price)}.</p>}
              <p className="film-note">
                Pictures show a DB11 coupe with a V12. The DB12 S Volante has a V8. Made from a{' '}
                <a href="https://sketchfab.com/3d-models/2017-aston-martin-db11-52l-twin-turbo-v12-936854ba7dde46f09a47d355d433808c" target="_blank" rel="noreferrer">3D model by Hari31</a>, CC BY 4.0.
              </p>
            </div>
            <div className="row">
              <Link to="/booking?car=car-aston-db12" className="btn btn-light">Book a test drive</Link>
              <Link to={`/configurator/${SLUG}`} className="btn btn-ghost-light">Customize it</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
