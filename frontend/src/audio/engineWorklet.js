import { EngineSynth } from './engineSynth';

// Runs the exhaust simulator on the browser's audio thread, so the page can't make it stutter.
class EngineProcessor extends AudioWorkletProcessor {
  constructor({ processorOptions }) {
    super();
    this.synth = new EngineSynth(sampleRate, processorOptions.engine);
    this.blocks = 0;
    this.port.onmessage = ({ data }) => {
      if (data.start) this.synth.start();
      if (data.stop) this.synth.stop();
      if ('throttle' in data) this.synth.wantThrottle = data.throttle;
    };
  }

  process(_, [out]) {
    const s = this.synth;
    let pop = 0;
    for (let i = 0; i < out[0].length; i += 1) {
      const v = s.sample();
      for (const channel of out) channel[i] = v;
      if (s.pop > pop) pop = s.pop;
    }
    this.pop = Math.max(this.pop || 0, pop);
    this.blocks += 1;
    if (this.blocks % 10 === 0) {
      this.port.postMessage({ rpm: s.rpm, throttle: s.throttle, pop: this.pop });
      this.pop = 0;
    }
    return true;
  }
}

registerProcessor('engine', EngineProcessor);
