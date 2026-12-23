import { useCallback, useEffect, useRef, useState } from 'react';
import { ENGINES, EngineSynth } from './engineSynth';
import { RECORDINGS } from './recordings';
import { recordedEngine } from './recordedEngine';
import workletUrl from './engineWorklet.js?worker&url';

const CRANK = 0.76; // seconds of starter motor before the engine catches

const load = (ctx, url) =>
  fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(url))))
    .then((b) => ctx.decodeAudioData(b));

// The computed engine, on the audio thread where the browser allows it.
async function computed(ctx, engine, onMessage) {
  if (!ctx.audioWorklet) return pageNode(ctx, engine, onMessage);
  await ctx.audioWorklet.addModule(workletUrl);
  const node = new AudioWorkletNode(ctx, 'engine', { numberOfInputs: 0, outputChannelCount: [2], processorOptions: { engine } });
  node.port.onmessage = ({ data }) => onMessage(data);
  node.send = (m) => node.port.postMessage(m);
  return node;
}

// A short, dense echo, like a concrete garage.
function garage(ctx) {
  const length = Math.round(ctx.sampleRate * 0.9);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c += 1) {
    const d = buffer.getChannelData(c);
    let low = 0;
    for (let i = 0; i < length; i += 1) {
      low += ((Math.random() * 2 - 1) - low) * 0.35;
      d[i] = low * Math.exp((-6 * i) / length);
    }
  }
  return new ConvolverNode(ctx, { buffer });
}

// Browsers only allow the audio thread on secure addresses. Elsewhere, compute on the page instead.
function pageNode(ctx, engine, onMessage) {
  const synth = new EngineSynth(ctx.sampleRate, engine);
  const node = ctx.createScriptProcessor(1024, 0, 2);
  node.onaudioprocess = ({ outputBuffer }) => {
    const l = outputBuffer.getChannelData(0);
    let pop = 0;
    for (let i = 0; i < l.length; i += 1) {
      l[i] = synth.sample();
      if (synth.pop > pop) pop = synth.pop;
    }
    outputBuffer.copyToChannel(l, 1);
    onMessage({ rpm: synth.rpm, throttle: synth.throttle, pop });
  };
  node.send = (m) => {
    if (m.start) synth.start();
    if (m.stop) synth.stop();
    if ('throttle' in m) synth.wantThrottle = m.throttle;
  };
  return node;
}

export function useEngine(engine) {
  const [state, setState] = useState('off'); // off, cranking, running
  const [muted, setMuted] = useState(false);
  const [failed, setFailed] = useState(false);
  // Read every frame by the 3D view and the rev counter, so it lives outside React's state.
  const live = useRef({ rpm: 0, throttle: 0, pop: 0, running: false, electric: false, redline: 7000 });
  const rig = useRef(null);
  const run = useRef(0);

  const close = useCallback(() => {
    run.current += 1;
    clearTimeout(rig.current?.timer);
    rig.current?.node?.close?.();
    rig.current?.ctx.close().catch(() => {});
    rig.current = null;
    Object.assign(live.current, { rpm: 0, throttle: 0, pop: 0, running: false });
  }, []);

  useEffect(() => close, [close]);

  const start = useCallback(async () => {
    close();
    const id = run.current;
    const spec = ENGINES[engine];
    Object.assign(live.current, { electric: Boolean(spec.electric), redline: spec.redline });
    setFailed(false);
    setState('cranking');
    let ctx;
    try {
      ctx = new AudioContext({ latencyHint: 'interactive' });
      rig.current = { ctx };
      const onMessage = (m) => {
        if (run.current === id) Object.assign(live.current, m, { pop: Math.max(live.current.pop, m.pop) });
      };
      // The real car if we have it. If its file can't load, the computed engine steps in.
      const rec = RECORDINGS[engine];
      const buffer = rec ? await load(ctx, rec.file).catch(() => null) : null;
      let node;
      let sound;
      if (buffer) {
        let synth = null;
        if (!rec.rev) {
          synth = await computed(ctx, engine, (m) => { synth.rpm = m.rpm; });
        }
        if (run.current !== id) return;
        node = recordedEngine(ctx, rec, buffer, synth, live.current);
        sound = node.out;
      } else {
        node = await computed(ctx, engine, onMessage);
        sound = node;
      }
      if (run.current !== id) return;
      const volume = new GainNode(ctx, { gain: 1 });
      const press = new DynamicsCompressorNode(ctx, { threshold: -14, ratio: 5, attack: 0.004, release: 0.16 });
      const makeup = new GainNode(ctx, { gain: 1.25 });
      // Stops the loudest moments from crackling in the speakers.
      const limit = new DynamicsCompressorNode(ctx, { threshold: -5, knee: 0, ratio: 20, attack: 0.001, release: 0.08 });
      const trim = new GainNode(ctx, { gain: 0.8 });
      const echo = new GainNode(ctx, { gain: buffer ? 0.07 : 0.2 });
      sound.connect(press);
      sound.connect(garage(ctx)).connect(echo).connect(press);
      press.connect(makeup).connect(volume).connect(limit).connect(trim).connect(ctx.destination);
      rig.current = { ctx, node, volume };

      let wait = 0.05;
      if (buffer && rec.start) {
        // This recording has the car's own starter motor in it.
        node.send({ start: true });
        wait = CRANK;
      } else if (!spec.electric) {
        const clip = await load(ctx, '/sound/starter.mp3');
        if (run.current !== id) return;
        const crank = new AudioBufferSourceNode(ctx, { buffer: clip });
        crank.connect(new GainNode(ctx, { gain: 1.5 })).connect(volume);
        crank.start();
        wait = CRANK;
      }
      rig.current.timer = setTimeout(() => {
        if (!buffer || !rec.start) node.send({ start: true });
        live.current.running = true;
        setState('running');
      }, wait * 1000);
    } catch {
      if (run.current !== id) return;
      close();
      setState('off');
      setFailed(true);
    }
  }, [engine, close]);

  const stop = useCallback(() => {
    if (!rig.current?.node) {
      close();
      setState('off');
      return;
    }
    clearTimeout(rig.current.timer);
    rig.current.node.send({ stop: true });
    live.current.running = false;
    setState('off');
    const id = run.current;
    rig.current.timer = setTimeout(() => run.current === id && close(), 2600);
  }, [close]);

  const setThrottle = useCallback((throttle) => rig.current?.node?.send({ throttle }), []);

  useEffect(() => {
    const { ctx, volume } = rig.current || {};
    volume?.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.02);
  }, [muted, state]);

  return { state, live, start, stop, setThrottle, muted, setMuted, failed };
}
