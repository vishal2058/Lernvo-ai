// All music and sounds are made in the browser, so there is nothing to download.
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
const BEAT = 60 / 76;
/** Four slow chords in D minor: bass note, pad notes and the bell tune over them (one note per half beat, 0 = rest). */
const SCORE = [
  { bass: 38, pad: [50, 57, 60, 64, 65], tune: [81, 0, 0, 77, 0, 76, 0, 0, 74, 0, 0, 0, 69, 0, 0, 0] },
  { bass: 34, pad: [50, 53, 57, 58, 65], tune: [77, 0, 0, 74, 0, 72, 0, 0, 69, 0, 0, 0, 65, 0, 69, 0] },
  { bass: 31, pad: [50, 55, 58, 62, 69], tune: [74, 0, 0, 70, 0, 69, 0, 0, 67, 0, 0, 70, 0, 0, 74, 0] },
  { bass: 33, pad: [52, 55, 57, 61, 64], tune: [76, 0, 0, 73, 0, 74, 0, 0, 69, 0, 0, 0, 64, 0, 0, 0] },
];

export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private music!: GainNode;
  private fx!: GainNode;
  private room!: ConvolverNode;
  private padTone!: BiquadFilterNode;
  private pulse!: GainNode;
  private noise!: AudioBuffer;
  private beat = 0;
  private step = 0;
  private nextAt = 0;
  private timer = 0;
  private tension = 0;
  muted = false;

  /** Call from a tap or key press: browsers only allow sound after one. */
  unlock() {
    if (!this.ctx) {
      const c = (this.ctx = new AudioContext());
      this.out = c.createGain();
      this.out.gain.value = this.muted ? 0 : 0.7;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -16;
      comp.ratio.value = 5;
      const trim = c.createGain();
      trim.gain.value = 0.72;
      this.out.connect(comp).connect(trim).connect(c.destination);
      this.fx = c.createGain();
      this.fx.gain.value = 1.8;
      this.fx.connect(this.out);
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      // the echo of a big stone hall
      const len = Math.floor(c.sampleRate * 2.8);
      const ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const e = ir.getChannelData(ch);
        let soft = 0;
        for (let i = 0; i < len; i++) {
          const u = i / len;
          const k = 0.75 - u * 0.62; // the tail gets darker
          soft += (Math.random() * 2 - 1 - soft) * k;
          e[i] = soft * (1 - u) ** 3;
        }
      }
      this.room = c.createConvolver();
      this.room.buffer = ir;
      const wet = c.createGain();
      wet.gain.value = 0.55;
      this.room.connect(wet).connect(this.out);
      this.startMusic();
    }
    void this.ctx.resume();
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.03);
  }
  sleep(on: boolean) {
    if (on) void this.ctx?.suspend();
    else void this.ctx?.resume();
  }
  close() {
    clearInterval(this.timer);
    void this.ctx?.close();
    this.ctx = null;
  }

  // ---------------------------------------------------------------- music
  private startMusic() {
    const c = this.ctx!;
    this.music = c.createGain();
    this.music.gain.value = 0;
    this.music.gain.setTargetAtTime(0.85, c.currentTime, 1.2);
    this.music.connect(this.out);
    const send = c.createGain();
    send.gain.value = 0.7;
    this.music.connect(send).connect(this.room);
    this.padTone = c.createBiquadFilter();
    this.padTone.type = "lowpass";
    this.padTone.frequency.value = 620;
    this.padTone.connect(this.music);
    this.pulse = c.createGain();
    this.pulse.gain.value = 0;
    this.pulse.connect(this.music);
    this.nextAt = c.currentTime + 0.1;
    this.timer = window.setInterval(() => this.compose(), 120);
  }
  /** Writes the next moments of music a little ahead of time. */
  private compose() {
    const c = this.ctx;
    if (!c || c.state !== "running") return;
    if (this.nextAt < c.currentTime) this.nextAt = c.currentTime + 0.05;
    while (this.nextAt < c.currentTime + 0.5) {
      const at = this.nextAt, i = this.step % 16, round = Math.floor(this.step / 64);
      const chord = SCORE[Math.floor(this.step / 16) % 4];
      if (i === 0) {
        for (const [k, n] of chord.pad.entries()) this.pad(hz(n), at, BEAT * 8, 0.1 - k * 0.008, (k - 2) * 0.35);
        this.voice(hz(chord.bass), at, BEAT * 7.5, 0.075, "sine", this.music, 0.6);
      }
      if (i === 8) this.voice(hz(chord.bass + 12), at, BEAT * 3, 0.12, "triangle", this.padTone, 0.3);
      // the bell tune rests on every third round, so it does not get tiring
      const n = chord.tune[i];
      if (n && round % 3 !== 2) this.bell(hz(n), at, 0.12);
      // a quiet, driving pulse that is only heard when they are close
      for (const half of [0, 1]) this.pluck(hz(chord.bass + (half ? 24 : 12)), at + (half * BEAT) / 4, i % 4 === 0 && !half ? 0.3 : 0.17);
      this.step++;
      this.nextAt += BEAT / 2;
    }
  }
  private voice(f: number, at: number, dur: number, vol: number, type: OscillatorType, to: AudioNode, rise = 0.02) {
    const c = this.ctx!;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + rise);
    g.gain.setTargetAtTime(0, at + dur * 0.7, dur * 0.16);
    o.connect(g).connect(to);
    o.start(at);
    o.stop(at + dur * 1.6);
  }
  private pad(f: number, at: number, dur: number, vol: number, side: number) {
    const c = this.ctx!;
    const g = c.createGain(), p = c.createStereoPanner();
    p.pan.value = side;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(vol, at + 1.9);
    g.gain.setTargetAtTime(0, at + dur, 0.9);
    for (const cents of [-7, 6]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.detune.value = cents;
      o.connect(g);
      o.start(at);
      o.stop(at + dur + 5);
    }
    g.connect(p).connect(this.padTone);
  }
  private bell(f: number, at: number, vol: number, to: AudioNode = this.music) {
    for (const [k, v, d] of [[1, 1, 2.4], [2.01, 0.32, 1.3], [3.98, 0.12, 0.5]]) {
      const c = this.ctx!;
      const o = c.createOscillator(), g = c.createGain();
      o.frequency.value = f * k;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(vol * v, at + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g).connect(to);
      o.start(at);
      o.stop(at + d + 0.05);
    }
  }
  private pluck(f: number, at: number, vol: number) {
    if (this.tension < 0.35) return;
    const c = this.ctx!;
    const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter();
    o.type = "sawtooth";
    o.frequency.value = f;
    lp.type = "lowpass";
    lp.Q.value = 3;
    lp.frequency.setValueAtTime(300 + this.tension * 900, at);
    lp.frequency.exponentialRampToValueAtTime(120, at + 0.16);
    g.gain.setValueAtTime(vol, at);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.19);
    o.connect(lp).connect(g).connect(this.pulse);
    o.start(at);
    o.stop(at + 0.2);
  }
  private duck(to: number, seconds: number) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, g = this.music.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(to, t, 0.06);
    g.setTargetAtTime(0.85, t + seconds, 0.9);
  }

  // ---------------------------------------------------------------- building blocks for effects
  private tone(from: number, to: number, dur: number, vol: number, type: OscillatorType = "sine", at = 0, echo = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.fx);
    if (echo) this.echo(g, echo);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  private hiss(from: number, to: number, dur: number, vol: number, at = 0, q = 1, echo = 0, rise = 0.004) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + rise);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.fx);
    if (echo) this.echo(g, echo);
    s.start(t, Math.random());
    s.stop(t + dur);
  }
  private echo(from: AudioNode, amount: number) {
    const g = this.ctx!.createGain();
    g.gain.value = amount;
    from.connect(g).connect(this.room);
  }
  /** A throat: a rough buzz shaped by two vowels. */
  private throat(f: number, dur: number, vol: number, at = 0, open = 1) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + at;
    const g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.22);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const rattle = c.createGain();
    const lfo = c.createOscillator(), depth = c.createGain();
    lfo.frequency.value = 19 + Math.random() * 9;
    depth.gain.value = 0.45;
    rattle.gain.value = 0.6;
    lfo.connect(depth).connect(rattle.gain);
    for (const k of [1, 1.013, 0.502]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(f * k * 0.85, t);
      o.frequency.linearRampToValueAtTime(f * k * 1.2, t + dur * 0.3);
      o.frequency.linearRampToValueAtTime(f * k * 0.62, t + dur);
      o.connect(rattle);
      o.start(t);
      o.stop(t + dur);
    }
    for (const [a, b, v] of [[420, 640, 1], [1050, 1350, 0.45]]) {
      const bp = c.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = 4.5;
      bp.frequency.setValueAtTime(a, t);
      bp.frequency.linearRampToValueAtTime(b * open, t + dur * 0.35);
      bp.frequency.linearRampToValueAtTime(a * 0.8, t + dur);
      const bg = c.createGain();
      bg.gain.value = v * 2.4;
      rattle.connect(bp).connect(bg).connect(g);
    }
    lfo.start(t);
    lfo.stop(t + dur);
    g.connect(this.fx);
    this.echo(g, 0.5);
  }

  // ---------------------------------------------------------------- effects
  key() {
    this.hiss(2300 + Math.random() * 900, 1200, 0.03, 0.13, 0, 1.6);
    this.tone(150 + Math.random() * 30, 90, 0.03, 0.06, "triangle");
  }
  scan(i: number) {
    this.tone(620 + i * 90, 660 + i * 90, 0.07, 0.07, "sine", 0, 0.15);
  }
  right() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    [74, 77, 81, 86].forEach((n, i) => this.bell(hz(n), t + i * 0.07, 0.13, this.fx));
    this.hiss(900, 5000, 0.4, 0.06, 0, 0.8, 0.3, 0.2);
  }
  /** one sound for each weapon */
  weapon(kind: number) {
    if (kind === 0) for (let i = 0; i < 5; i++) this.tone(1300, 220, 0.16, 0.08, "triangle", i * 0.11, 0.2), this.hiss(900, 160, 0.2, 0.24, i * 0.11 + 0.24);
    else if (kind === 1) for (let i = 0; i < 6; i++) this.hiss(5200 - i * 300, 900, 0.09, 0.28, i * 0.08, 0.6, 0.2), this.tone(90 + (i % 3) * 60, 40, 0.1, 0.16, "triangle", i * 0.08);
    else if (kind === 2) this.tone(150, 26, 1.1, 0.55, "sine", 0, 0.2), this.hiss(260, 60, 1, 0.7, 0, 0.6, 0.3), this.hiss(3000, 200, 0.5, 0.16);
    else this.tone(110, 520, 0.85, 0.16, "sawtooth"), this.tone(220, 1040, 0.85, 0.12, "triangle", 0, 0.3), this.hiss(500, 6000, 0.85, 0.2, 0, 1, 0.2), this.tone(120, 28, 0.8, 0.5, "sine", 0.7);
  }
  power() {
    [660, 880, 1320].forEach((n, i) => this.tone(n, n * 1.02, 0.2, 0.11, "sine", i * 0.07, 0.4));
  }
  wrong() {
    this.tone(196, 185, 0.28, 0.16, "triangle", 0, 0.3);
    this.tone(147, 131, 0.42, 0.2, "triangle", 0.12, 0.3);
    this.throat(105, 0.6, 0.34, 0.05, 1.2);
  }
  groan(at = 0) {
    this.throat(68 + Math.random() * 30, 1.1 + Math.random() * 0.5, 0.2, at);
  }
  door() {
    this.hiss(90, 260, 1.5, 0.8, 0, 0.7, 0.4);
    this.tone(55, 38, 1.4, 0.3, "triangle");
    for (let i = 0; i < 4; i++) this.tone(300, 70, 0.09, 0.22, "triangle", i * 0.13, 0.4);
  }
  win() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + 0.2;
    [62, 69, 74, 78, 81, 86].forEach((n, i) => this.bell(hz(n), t + i * 0.1, 0.15, this.fx));
    this.duck(0.35, 2);
  }
  /** Time is up: they run at him. */
  caught() {
    if (!this.ctx) return;
    this.duck(0.12, 3.6);
    this.throat(125, 0.8, 0.6, 0, 1.4);
    this.throat(88, 1.1, 0.32, 0.12);
    // dark swell of strings
    for (const n of [38, 39, 45, 51]) this.tone(hz(n), hz(n) * 1.03, 1.5, 0.12, "sawtooth", 0, 0.5);
  }
  /** Claws through the air, then skin. */
  slash() {
    this.hiss(700, 5200, 0.13, 0.5, 0, 0.8, 0.2, 0.06);
    this.hiss(5200, 1200, 0.18, 0.32, 0.07, 1.6, 0.25);
    this.hiss(900, 260, 0.2, 0.75, 0.1, 1.4);
    this.tone(120, 44, 0.2, 0.5, "sine", 0.1);
  }
  /** Teeth: a crunch, a tear and a wet growl. */
  bite() {
    this.tone(95, 34, 0.35, 0.75);
    for (let i = 0; i < 7; i++) this.hiss(1900 - i * 170, 420, 0.045 + Math.random() * 0.03, 0.75, i * 0.034 + Math.random() * 0.012, 2.2, 0.12);
    this.hiss(380, 1500, 0.2, 0.5, 0.2, 5);
    this.hiss(1500, 320, 0.3, 0.45, 0.38, 5, 0.15);
    this.throat(92, 1.2, 0.55, 0.12, 0.8);
  }
  spurt() {
    this.hiss(420 + Math.random() * 200, 1300, 0.09, 0.2, 0, 4, 0, 0.03);
    this.hiss(1200, 340, 0.16, 0.22, 0.08, 4);
  }
  drop() {
    this.tone(85, 30, 0.4, 0.7);
    this.hiss(320, 90, 0.35, 0.6, 0, 0.8, 0.25);
    this.groan(0.35);
  }
  relax() {
    this.squeeze(0, 1);
  }
  private squeeze(level: number, speed: number) {
    this.tension = level;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.padTone.frequency.setTargetAtTime(560 + level * 900, t, speed);
    this.pulse.gain.setTargetAtTime(Math.max(0, level - 0.35) * 0.75, t, speed);
  }
  /** The music tightens, and a heartbeat and groans speed up, as the zombies get close. */
  danger(level: number, dt: number) {
    this.squeeze(level, 0.5);
    if (level < 0.5) return;
    this.beat -= dt;
    if (this.beat <= 0) {
      this.beat = 1.15 - level * 0.6;
      this.tone(74, 44, 0.14, 0.3);
      this.tone(64, 40, 0.14, 0.2, "sine", 0.17);
      if (Math.random() < 0.22) this.groan(0.2);
    }
  }
}
