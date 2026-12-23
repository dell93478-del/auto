// A small exhaust simulator. Every cylinder fires in its real order, each firing sends a pressure pulse
// down its bank's exhaust pipe, and the pipes ring. Uneven left/right firing is what makes a V8 burble
// and an even V12 scream, so the engines differ for the same reason real ones do.

const even = (n, banks) => Array.from({ length: n }, (_, i) => ({ at: i / n, bank: banks[i % banks.length] }));

export const ENGINES = {
  flat6: { fire: even(6, [0, 1]), idle: 900, redline: 8800, pipes: [1.05, 1.13], tail: 1.5, rough: 0.16, bright: 1.15, drive: 2.3, crackle: 0.7, revUp: 9500 },
  i6: { fire: even(6, [0]), idle: 750, redline: 6600, pipes: [1.35, 1.35], tail: 2.2, rough: 0.1, bright: 0.85, drive: 1.9, crackle: 0.35, turbo: 0.35, revUp: 6500 },
  v8tt: { fire: even(8, [0, 1, 1, 0, 1, 0, 0, 1]), idle: 780, redline: 7200, pipes: [1.5, 1.62], tail: 2.3, rough: 0.2, bright: 0.95, drive: 2.6, crackle: 1, turbo: 0.45, revUp: 7600 },
  v8am: { fire: even(8, [0, 1, 1, 0, 1, 0, 0, 1]), idle: 850, redline: 7000, pipes: [1.36, 1.5], tail: 2, rough: 0.18, bright: 1.05, drive: 2.7, crackle: 1, turbo: 0.35, revUp: 7800 },
  v8sc: { fire: even(8, [0, 1, 1, 0, 1, 0, 0, 1]), idle: 680, redline: 6500, pipes: [1.75, 1.95], tail: 2.8, rough: 0.27, bright: 0.85, drive: 3, crackle: 0.8, blower: 0.5, revUp: 6300 },
  v10: { fire: even(10, [0, 1]), idle: 950, redline: 8700, pipes: [0.92, 1.0], tail: 1.35, rough: 0.14, bright: 1.05, drive: 2.5, crackle: 0.9, revUp: 10000 },
  v12: { fire: even(12, [0, 1]), idle: 900, redline: 8900, pipes: [0.78, 0.84], tail: 1.2, rough: 0.1, bright: 1.05, drive: 2.4, crackle: 0.6, revUp: 9800 },
  electric: { electric: true, idle: 600, redline: 12000, revUp: 11000 }
};

const SOUND_SPEED = 520; // m/s in hot exhaust gas

class Pipe {
  constructor(sr, metres, reflect, damp) {
    this.buf = new Float32Array(Math.max(2, Math.round((2 * metres * sr) / SOUND_SPEED)));
    this.i = 0;
    this.lp = 0;
    this.reflect = reflect;
    this.damp = damp;
  }
  run(x) {
    this.lp += (this.buf[this.i] - this.lp) * this.damp;
    const y = x - this.reflect * this.lp;
    this.buf[this.i] = y;
    this.i = (this.i + 1) % this.buf.length;
    return y;
  }
}

export class EngineSynth {
  constructor(sampleRate, id) {
    const e = ENGINES[id] || ENGINES.v8tt;
    this.sr = sampleRate;
    this.e = e;
    this.rpm = 0;
    this.throttle = 0;
    this.wantThrottle = 0;
    this.on = false;
    this.cycle = 0;
    this.cut = 0;
    this.flare = 0;
    this.pop = 0;
    this.popGap = 0;
    this.phase = [0, 0, 0, 0];
    this.swell = 0;
    this.lpA = this.lpB = this.hp = this.hpIn = this.sub = this.sub2 = this.slow = this.air = 0;
    if (e.electric) return;
    this.cyl = e.fire.map((f) => ({ ...f, a: 0, b: 0, tone: 1 + (Math.random() - 0.5) * e.rough }));
    this.pipes = e.pipes.map((m) => new Pipe(sampleRate, m, 0.46, 0.34));
    this.tail = new Pipe(sampleRate, e.tail, 0.42, 0.22);
  }

  start() {
    this.on = true;
    this.rpm = Math.max(this.rpm, 350);
    this.flare = 0.42; // the engine catches and jumps before it settles
  }

  stop() {
    this.on = false;
    this.wantThrottle = 0;
  }

  motion(dt) {
    const { idle, redline, revUp } = this.e;
    if (this.flare > 0) this.flare -= dt;
    const want = this.on ? Math.max(this.wantThrottle, this.flare > 0 ? 0.62 : 0) : 0;
    this.throttle += (want - this.throttle) * Math.min(1, dt * (want > this.throttle ? 22 : 14));
    if (this.cut > 0) this.cut -= dt;
    if (!this.on) {
      this.rpm = Math.max(0, this.rpm - (this.rpm * 1.5 + 420) * dt);
      return;
    }
    const push = this.cut > 0 ? 0 : this.throttle * revUp * (1 - 0.35 * (this.rpm / redline) ** 3);
    const drag = this.throttle < 0.05 ? (this.rpm - idle) * 1.9 : (this.rpm - idle) * 0.35;
    this.rpm += (push - drag) * dt;
    this.rpm += (Math.random() - 0.5) * 26 * Math.sqrt(dt) * 6;
    if (this.rpm > redline) {
      this.rpm = redline;
      this.cut = 0.055; // rev limiter
    }
  }

  sampleElectric(dt) {
    const f = this.rpm / 60;
    const add = (i, hz) => {
      this.phase[i] = (this.phase[i] + hz * dt) % 1;
      return Math.sin(2 * Math.PI * this.phase[i]);
    };
    this.swell += ((this.on ? 1 : 0) - this.swell) * dt * 3;
    const effort = 0.25 + 0.75 * this.throttle;
    const low = add(0, 48 + f * 0.55) + 0.7 * add(1, 72 + f * 0.83);
    const whine = add(2, f * 8 + 180) + 0.5 * add(3, f * 12.02 + 270);
    return Math.tanh((low * 0.42 + whine * 0.16 * (this.rpm / 9000 + 0.2)) * effort * 1.5) * this.swell * 0.6;
  }

  sample() {
    const dt = 1 / this.sr;
    this.motion(dt);
    if (this.e.electric) return this.sampleElectric(dt);
    if (this.rpm < 30) return 0;
    const { e, rpm } = this;
    const speed = rpm / e.redline;
    const load = this.on ? 0.3 + 0.7 * this.throttle : 0.12;
    const before = this.cycle;
    this.cycle += (rpm / 120) * dt;
    const wrapped = this.cycle >= 1;
    if (wrapped) this.cycle -= 1;

    // Pressure pulses. They last a share of the crank turn, so they tighten as the engine speeds up.
    const width = Math.min(0.0052, Math.max(0.0007, 62 / (6 * rpm)));
    const ka = Math.exp(-dt / width);
    const kb = Math.exp(-dt / (width * 0.16));
    const noise = Math.random() * 2 - 1;
    const bank = [0, 0];
    for (const c of this.cyl) {
      const fired = wrapped ? c.at >= before || c.at < this.cycle : c.at >= before && c.at < this.cycle;
      if (fired && this.on && this.cut <= 0) {
        const wobble = 1 + (Math.random() - 0.5) * e.rough * (2.2 - 1.6 * speed);
        const hit = load * c.tone * wobble;
        c.a += hit;
        c.b += hit;
      }
      c.a *= ka;
      c.b *= kb;
      bank[c.bank] += c.a - c.b;
    }

    // Unburnt fuel popping in the hot exhaust when the throttle snaps shut.
    if (this.on && this.throttle < 0.12 && speed > 0.34) {
      this.popGap -= dt;
      if (this.popGap <= 0) {
        this.pop = e.crackle * (0.5 + Math.random() * 1.1);
        this.popGap = 0.025 + Math.random() * 0.11;
      }
    }
    this.pop *= Math.exp(-dt / 0.0045);

    let x = 0;
    for (let i = 0; i < 2; i += 1) {
      const p = bank[i];
      const rush = p * noise * (0.16 + 0.2 * load);
      x += this.pipes[i].run(p + rush + this.pop * noise * 0.9);
    }
    const y = this.tail.run(x * 0.6);

    // An open pipe radiates changes in pressure, so the edge of each pulse is what carries.
    this.hp = 0.985 * (this.hp + y - this.hpIn);
    this.hpIn = y;
    this.sub += (y - this.sub) * Math.min(1, dt * 2 * Math.PI * 120);
    // The part you feel in your chest: under 120 Hz, without the steady pressure.
    this.slow += (this.sub - this.slow) * dt * 2 * Math.PI * 28;
    this.sub2 = this.sub - this.slow;
    const open = Math.min(0.85, dt * 2 * Math.PI * (900 + 5200 * load * e.bright * (0.35 + 0.65 * speed)));
    this.lpA += (this.hp - this.lpA) * open;
    this.lpB += (this.lpA - this.lpB) * open;
    let out = this.lpB * 1.1 + this.sub2 * 1.5;

    // Air drawn in, and the whistle of a turbo or supercharger.
    this.air += (noise - this.air) * 0.25;
    out += this.air * 0.05 * this.throttle * speed;
    if (e.turbo || e.blower) {
      const hz = e.blower ? (rpm / 60) * 13.5 : 1800 + 5200 * speed;
      this.phase[0] = (this.phase[0] + hz * dt) % 1;
      this.swell += (this.throttle * speed - this.swell) * dt * 5;
      out += Math.sin(2 * Math.PI * this.phase[0]) * this.swell * 0.05 * (e.blower ? e.blower * 3 : e.turbo);
    }
    return Math.tanh(out * e.drive) * 0.9;
  }
}
