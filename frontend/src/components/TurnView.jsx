import { useEffect, useRef, useState } from 'react';
import { Composer, recipe } from './compose';

const wrap = (a) => ((a % 360) + 360) % 360;
const between = (a, b) => ((b - a + 540) % 360) - 180;

// Turns a car by stepping through finished pictures, so it looks just as real moving as it does still.
export default function TurnView({ set, build, angle = 40, nudge = 0, label, shaking = false }) {
  const { base } = set;
  const canvas = useRef(null);
  const box = useRef(null);
  const state = useRef({ at: angle - 60, goal: angle, speed: 0, zoom: 1, wantZoom: 1, dragging: false, drawn: '' });
  const store = useRef({ build: '', images: new Map() });
  const wake = useRef(() => {});
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const s = state.current;
    s.goal = s.at + between(s.at, angle);
    s.speed = 0;
    wake.current();
  }, [angle, nudge]);

  const composer = useRef(null);
  useEffect(() => {
    const c = new Composer(base);
    composer.current = { c, views: c.open() };
    composer.current.views.catch(() => {});
    return () => {
      c.close();
      store.current.images.forEach((i) => i.release());
      store.current = { build: '', images: new Map() };
    };
  }, [base]);

  // Put this build's pictures together: the side being looked at first, then all the way round.
  const key = JSON.stringify(recipe(build, set));
  useEffect(() => {
    let live = true;
    const images = new Map();
    const parts = JSON.parse(key);
    (async () => {
      const { c, views } = composer.current;
      const need = parts.map(([k]) => k);
      const usable = (await views).filter((v) => (!need.includes('paintg') || v.gloss) && (!need.includes('paintm') || v.matte));
      const near = usable.map((v) => ({ ...v, off: Math.abs(between(v.angle, state.current.goal)) }));
      if (!near.length) throw new Error('no pictures yet');
      const first = near.reduce((x, y) => (x.off < y.off ? x : y));
      const add = async (v) => {
        const img = await c.make(v, parts, () => live);
        if (!img) return;
        if (!live) {
          img.release();
          return;
        }
        images.set(v.angle, img);
        wake.current();
      };
      await add(first);
      if (!live) return;
      const old = store.current.images;
      store.current = { build: key, images };
      state.current.drawn = '';
      setReady(true);
      wake.current();
      setTimeout(() => old.forEach((i) => i.release()), 500);
      const rest = near.filter((v) => v !== first);
      const queue = [...new Set([6, 3, 2, 1].flatMap((n) => rest.filter((_, i) => i % n === 0)))];
      await Promise.all(Array.from({ length: 4 }, async () => {
        while (live && queue.length) await add(queue.shift()).catch(() => {});
      }));
    })().catch(() => live && setFailed(true));
    return () => {
      live = false;
      if (store.current.images !== images) images.forEach((i) => i.release());
    };
  }, [base, key]);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el.getContext('2d', { alpha: false });
    const s = state.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;

    const draw = () => {
      const { images } = store.current;
      if (!images.size) return;
      let best = null;
      let off = 999;
      images.forEach((_, a) => {
        const d = Math.abs(between(a, s.at));
        if (d < off) { off = d; best = a; }
      });
      const key = `${best}|${s.zoom.toFixed(3)}|${el.width}|${el.height}|${store.current.build}`;
      if (key === s.drawn) return;
      s.drawn = key;
      const img = images.get(best);
      const { width: W, height: H } = el;
      // Fill the frame, but never cut the car off. How much of the picture's width it takes up depends on the
      // angle: least from the front, most from the side.
      const rad = (s.at * Math.PI) / 180;
      const span = 0.4 + 0.5 * Math.abs(Math.sin(rad)) ** 0.75;
      const snug = Math.min(Math.max(W / img.width, H / img.height) * 1.15, W / (span * 1.07 * img.width));
      const scale = Math.max(W / img.width, snug) * s.zoom;
      const w = img.width * scale;
      const h = img.height * scale;
      const x = (W - w) / 2;
      const y = h < H ? H - h : (H - h) * 0.6;
      ctx.imageSmoothingQuality = 'high';
      // In a tall frame, carry the plain backdrop on up to the top.
      if (y > 0) ctx.drawImage(img, 0, 0, img.width, 2, x, 0, w, y + 1);
      ctx.drawImage(img, x, y, w, h);
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      if (!s.dragging) {
        if (Math.abs(s.speed) > 2) {
          s.goal += s.speed * dt;
          s.speed *= Math.exp(-dt * 3.2);
        } else s.speed = 0;
      }
      s.at += (s.goal - s.at) * (calm ? 1 : 1 - Math.exp(-dt * (s.dragging ? 22 : 7)));
      s.zoom += (s.wantZoom - s.zoom) * (1 - Math.exp(-dt * 12));
      draw();
      const moving = s.dragging || s.speed || Math.abs(s.goal - s.at) > 0.05 || Math.abs(s.wantZoom - s.zoom) > 0.002;
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    wake.current = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const size = () => {
      const r = box.current.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.max(1, Math.round(r.width * dpr));
      el.height = Math.max(1, Math.round(r.height * dpr));
      s.drawn = '';
      draw();
    };
    const watch = new ResizeObserver(size);
    watch.observe(box.current);

    // Scrolling over the car zooms in. At normal size, scrolling back moves the page as usual.
    const wheel = (e) => {
      const next = Math.min(2.2, Math.max(1, s.wantZoom * Math.exp(-e.deltaY * 0.0013)));
      if (next === s.wantZoom) return;
      e.preventDefault();
      s.wantZoom = next;
      wake.current();
    };
    el.addEventListener('wheel', wheel, { passive: false });
    wake.current();
    return () => {
      cancelAnimationFrame(frame);
      frame = 0;
      watch.disconnect();
      el.removeEventListener('wheel', wheel);
    };
  }, []);

  const hold = useRef(null);
  const down = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    hold.current = { x: e.clientX, t: performance.now(), v: 0 };
    state.current.dragging = true;
    state.current.speed = 0;
    wake.current();
  };
  const move = (e) => {
    const h = hold.current;
    if (!h) return;
    const turn = ((e.clientX - h.x) / box.current.clientWidth) * -230;
    const now = performance.now();
    h.v = 0.7 * h.v + 0.3 * (turn / Math.max(8, now - h.t)) * 1000;
    h.x = e.clientX;
    h.t = now;
    state.current.goal += turn;
  };
  const up = () => {
    const h = hold.current;
    if (!h) return;
    hold.current = null;
    state.current.dragging = false;
    state.current.speed = performance.now() - h.t < 80 ? Math.max(-420, Math.min(420, h.v)) : 0;
    wake.current();
  };
  const keys = (e) => {
    const step = { ArrowLeft: 15, ArrowRight: -15 }[e.key];
    if (!step) return;
    e.preventDefault();
    state.current.goal += step;
    wake.current();
  };

  return (
    <div ref={box} className={`turn-view ${shaking ? 'is-shaking' : ''}`}>
      <canvas
        ref={canvas}
        role="img"
        tabIndex={0}
        aria-label={`${label}. Drag or use the left and right arrow keys to turn the car.`}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onKeyDown={keys}
      />
      {!ready && <p className="turn-wait" role="status">{failed ? 'The pictures couldn’t load. Check your connection and reload.' : 'Loading the car'}</p>}
    </div>
  );
}
