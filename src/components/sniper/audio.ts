// Synthesized sound effects (Web Audio). No audio files to download, so the game works offline.

type Ctx = AudioContext;

export class Sfx {
  private ctx: Ctx | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  muted = false;

  /** Must be called from a user gesture (tap / click) so mobile browsers allow audio. */
  unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.7;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      this.master.connect(comp).connect(this.ctx.destination);
      const len = this.ctx.sampleRate * 1.5;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    void this.ctx.resume();
  }

  close() {
    void this.ctx?.close();
    this.ctx = null;
  }

  private nodes(): { ctx: Ctx; master: GainNode; noise: AudioBuffer } | null {
    if (this.muted || !this.ctx || !this.master || !this.noise) return null;
    return { ctx: this.ctx, master: this.master, noise: this.noise };
  }

  private noiseBurst(opts: {
    at?: number;
    dur: number;
    gain: number;
    type: BiquadFilterType;
    freq: number;
    freqEnd?: number;
    q?: number;
  }) {
    const n = this.nodes();
    if (!n) return;
    const t = n.ctx.currentTime + (opts.at ?? 0);
    const src = n.ctx.createBufferSource();
    src.buffer = n.noise;
    const f = n.ctx.createBiquadFilter();
    f.type = opts.type;
    f.frequency.setValueAtTime(opts.freq, t);
    if (opts.freqEnd) f.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.dur);
    f.Q.value = opts.q ?? 0.8;
    const g = n.ctx.createGain();
    g.gain.setValueAtTime(opts.gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    src.connect(f).connect(g).connect(n.master);
    src.start(t, Math.random() * 0.5);
    src.stop(t + opts.dur + 0.05);
  }

  private tone(opts: {
    at?: number;
    dur: number;
    gain: number;
    type: OscillatorType;
    freq: number;
    freqEnd?: number;
  }) {
    const n = this.nodes();
    if (!n) return;
    const t = n.ctx.currentTime + (opts.at ?? 0);
    const o = n.ctx.createOscillator();
    o.type = opts.type;
    o.frequency.setValueAtTime(opts.freq, t);
    if (opts.freqEnd) o.frequency.exponentialRampToValueAtTime(opts.freqEnd, t + opts.dur);
    const g = n.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(opts.gain, t + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, t + opts.dur);
    o.connect(g).connect(n.master);
    o.start(t);
    o.stop(t + opts.dur + 0.05);
  }

  shot() {
    // Sharp crack + heavy low thump + room tail
    this.noiseBurst({ dur: 0.09, gain: 1.0, type: "highpass", freq: 1800 });
    this.noiseBurst({ dur: 0.45, gain: 0.9, type: "lowpass", freq: 2400, freqEnd: 180 });
    this.tone({ dur: 0.32, gain: 0.9, type: "sine", freq: 150, freqEnd: 38 });
    this.noiseBurst({ at: 0.05, dur: 0.9, gain: 0.12, type: "bandpass", freq: 600, freqEnd: 200, q: 0.5 });
  }

  bolt() {
    this.noiseBurst({ at: 0.18, dur: 0.04, gain: 0.35, type: "highpass", freq: 3500 });
    this.noiseBurst({ at: 0.3, dur: 0.05, gain: 0.3, type: "bandpass", freq: 2200, q: 3 });
    this.noiseBurst({ at: 0.44, dur: 0.04, gain: 0.4, type: "highpass", freq: 3000 });
  }

  reload() {
    this.noiseBurst({ dur: 0.05, gain: 0.35, type: "bandpass", freq: 1500, q: 2 });
    this.noiseBurst({ at: 0.7, dur: 0.06, gain: 0.45, type: "bandpass", freq: 1100, q: 2 });
    this.noiseBurst({ at: 1.2, dur: 0.04, gain: 0.4, type: "highpass", freq: 3000 });
    this.noiseBurst({ at: 1.4, dur: 0.04, gain: 0.4, type: "highpass", freq: 3200 });
  }

  empty() {
    this.noiseBurst({ dur: 0.03, gain: 0.3, type: "highpass", freq: 4000 });
  }

  hit() {
    this.tone({ dur: 0.07, gain: 0.25, type: "triangle", freq: 1900 });
  }

  crit() {
    this.tone({ dur: 0.08, gain: 0.3, type: "triangle", freq: 1500 });
    this.tone({ at: 0.07, dur: 0.14, gain: 0.3, type: "triangle", freq: 2400 });
  }

  explosion(distance = 15) {
    const v = Math.max(0.25, Math.min(1, 18 / distance));
    this.noiseBurst({ dur: 1.4, gain: 0.9 * v, type: "lowpass", freq: 1400, freqEnd: 70 });
    this.tone({ dur: 0.8, gain: 0.8 * v, type: "sine", freq: 90, freqEnd: 28 });
    this.noiseBurst({ at: 0.08, dur: 0.6, gain: 0.25 * v, type: "highpass", freq: 2500, freqEnd: 900 });
  }

  laser() {
    this.tone({ dur: 0.22, gain: 0.12, type: "sawtooth", freq: 1300, freqEnd: 220 });
  }

  charge() {
    this.tone({ dur: 0.45, gain: 0.05, type: "square", freq: 300, freqEnd: 1200 });
  }

  hurt() {
    this.tone({ dur: 0.35, gain: 0.4, type: "sawtooth", freq: 120, freqEnd: 45 });
    this.noiseBurst({ dur: 0.2, gain: 0.3, type: "lowpass", freq: 900 });
  }

  wave() {
    this.tone({ dur: 0.18, gain: 0.18, type: "triangle", freq: 660 });
    this.tone({ at: 0.15, dur: 0.18, gain: 0.18, type: "triangle", freq: 880 });
    this.tone({ at: 0.3, dur: 0.35, gain: 0.2, type: "triangle", freq: 1320 });
  }

  scope() {
    this.noiseBurst({ dur: 0.08, gain: 0.15, type: "bandpass", freq: 900, freqEnd: 2600, q: 1.5 });
  }
}

export function vibrate(pattern: number | number[]) {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    /* not supported */
  }
}
