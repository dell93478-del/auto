// Plays a real car from its recording: cold start, idle, and revs that follow the throttle.
// "synth" is only used by cars whose recording has no revs.
export function recordedEngine(ctx, rec, buffer, synth, live) {
  const out = new GainNode(ctx);
  const synthGain = new GainNode(ctx, { gain: 0 });
  synth?.connect(synthGain).connect(out);

  const [idleRpm, peakRpm] = rec.rpm;
  const span = ([a, b]) => b - a;
  let idle;
  let starting;
  let rev;
  let fall;
  let pressed = false;
  let pressedAt = 0;
  let on = false;
  let rpm = 0;
  let last = 0;

  const voice = (cue, { at = ctx.currentTime, gain = 1, fadeIn = 0.03, rate = 1, loop = null, length } = {}) => {
    const src = new AudioBufferSourceNode(ctx, { buffer, playbackRate: rate });
    const level = new GainNode(ctx, { gain: 0 });
    level.gain.setValueAtTime(0, at);
    level.gain.linearRampToValueAtTime(gain, at + fadeIn);
    src.connect(level).connect(out);
    if (loop) {
      src.loop = true;
      [src.loopStart, src.loopEnd] = loop;
      src.start(at, cue[0]);
    } else {
      src.start(at, cue[0], length || span(cue));
    }
    return {
      src,
      to(value, time) {
        const now = ctx.currentTime;
        level.gain.cancelScheduledValues(now);
        level.gain.setTargetAtTime(value, now, time / 3);
      },
      end(time) {
        this.to(0, time);
        try { src.stop(ctx.currentTime + time * 1.6); } catch { /* already finished */ }
      }
    };
  };

  // How far the revs have climbed since the throttle opened, 0 to 1.
  const rise = rec.rev ? rec.hold[0] - rec.rev[0] : 0.8;
  const climbed = () => Math.min(1, (ctx.currentTime - pressedAt) / rise);
  const extra = () => 1 + (rec.climb - 1) * Math.min(1, Math.max(0, ctx.currentTime - pressedAt - rise) / 1.3);

  const start = () => {
    on = true;
    const now = ctx.currentTime;
    if (rec.start) {
      starting = voice(rec.start, { fadeIn: 0.01 });
      idle = voice(rec.idle, { at: now + span(rec.start) - 0.6, fadeIn: 0.6, loop: rec.idle });
    } else {
      // The recording begins with the engine already warm: catch, jump, settle.
      idle = voice(rec.idle, { gain: 1.9, fadeIn: 0.05, rate: 1.9, loop: rec.idle });
      idle.src.playbackRate.setTargetAtTime(1, now + 0.25, 0.4);
      setTimeout(() => on && !pressed && idle.to(1, 0.9), 350);
    }
    rpm = idleRpm * 2.4;
    synth?.send({ start: true });
  };

  const open = () => {
    pressedAt = ctx.currentTime;
    fall?.end(0.08);
    starting?.end(0.1);
    fall = null;
    starting = null;
    if (!rec.rev) {
      synth.send({ throttle: 1 });
      synthGain.gain.cancelScheduledValues(pressedAt);
      synthGain.gain.setTargetAtTime(0.95, pressedAt, 0.05);
      idle.to(0.5, 0.3);
      idle.src.playbackRate.setTargetAtTime(1.7, pressedAt, 0.35);
      return;
    }
    idle.to(0, 0.12);
    rev?.end(0.05);
    rev = voice(rec.rev, { fadeIn: 0.02, loop: rec.hold });
    rev.src.playbackRate.setValueAtTime(1, pressedAt + rise);
    rev.src.playbackRate.linearRampToValueAtTime(rec.climb, pressedAt + rise + 1.3);
  };

  const shut = () => {
    const now = ctx.currentTime;
    if (!rec.rev) {
      synth.send({ throttle: 0 });
      synthGain.gain.cancelScheduledValues(now);
      synthGain.gain.setTargetAtTime(0, now + 0.9, 0.35);
      idle.to(1, 2);
      idle.src.playbackRate.setTargetAtTime(1, now, 0.45);
      return;
    }
    const height = climbed();
    const rate = extra();
    let settle = 0.9;
    if (rec.fall) {
      rev.end(0.1);
      const from = Math.max(1, rec.fallRate * (rate / rec.climb)) * (0.72 + 0.28 * height);
      fall = voice(rec.fall, { gain: 0.35 + 0.65 * height, fadeIn: 0.05, rate: from });
      fall.src.playbackRate.setTargetAtTime(1, now + 0.05, 0.35);
      settle = span(rec.fall) * 0.55;
    } else {
      // No recording of the revs dropping: let the top note wind down.
      const p = rev.src.playbackRate;
      p.cancelScheduledValues(now);
      p.setValueAtTime(rate, now);
      p.setTargetAtTime(0.3, now, 0.42);
      rev.end(1.1);
    }
    rev = null;
    const mark = now;
    setTimeout(() => on && !pressed && pressedAt < mark && idle.to(1, 0.7), settle * 1000);
  };

  const timer = setInterval(() => {
    const now = ctx.currentTime;
    const dt = Math.min(0.1, now - last);
    last = now;
    if (!on) rpm = Math.max(0, rpm - (rpm * 2 + 500) * dt);
    else if (pressed) {
      const top = idleRpm + (peakRpm - idleRpm) * climbed() ** 0.8;
      rpm += (top - rpm) * Math.min(1, dt * 14);
      if (climbed() === 1) rpm = peakRpm - Math.random() * peakRpm * 0.02;
    } else rpm += (idleRpm - rpm) * Math.min(1, dt * 1.9) + (Math.random() - 0.5) * 14;
    live.throttle += ((pressed ? 1 : 0) - live.throttle) * Math.min(1, dt * 14);
    if (synth && !rec.rev && (pressed || synthGain.gain.value > 0.2)) rpm = synth.rpm || rpm;
    live.rpm = rpm;
    if (on && !pressed && rpm > peakRpm * 0.42 && Math.random() < 0.3) live.pop = 1;
  }, 33);

  return {
    out,
    send(m) {
      if (m.start) start();
      if ('throttle' in m && on) {
        const next = m.throttle > 0;
        if (next !== pressed) {
          pressed = next;
          if (pressed) open();
          else shut();
        }
      }
      if (m.stop) {
        on = false;
        pressed = false;
        synth?.send({ stop: true });
        synthGain.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
        [idle, starting, rev, fall].forEach((v) => {
          v?.src.playbackRate.setTargetAtTime(0.45, ctx.currentTime, 0.35);
          v?.end(0.8);
        });
      }
    },
    close: () => clearInterval(timer)
  };
}
