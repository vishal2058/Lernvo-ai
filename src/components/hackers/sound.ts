// All sounds are made in the browser, so there is nothing to download.
export class Sound {
  private ctx: AudioContext | null = null;
  private out!: GainNode;
  private noise!: AudioBuffer;
  private drone: GainNode | null = null;
  private beat = 0;
  muted = false;

  /** Call from a tap or key press: browsers only allow sound after one. */
  unlock() {
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const c = this.ctx;
      this.out = c.createGain();
      this.out.gain.value = this.muted ? 0 : 0.6;
      const comp = c.createDynamicsCompressor();
      this.out.connect(comp).connect(c.destination);
      this.noise = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.startDrone();
    }
    void this.ctx.resume();
  }
  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx) this.out.gain.setTargetAtTime(m ? 0 : 0.6, this.ctx.currentTime, 0.03);
  }
  sleep(on: boolean) {
    if (on) void this.ctx?.suspend();
    else void this.ctx?.resume();
  }
  close() {
    void this.ctx?.close();
    this.ctx = null;
  }

  private startDrone() {
    const c = this.ctx!;
    const g = (this.drone = c.createGain());
    g.gain.value = 0.05;
    const f = c.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.value = 170;
    for (const hz of [49, 49.6, 73.6]) {
      const o = c.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz;
      o.connect(f);
      o.start();
    }
    const n = c.createBufferSource();
    n.buffer = this.noise;
    n.loop = true;
    const nf = c.createBiquadFilter();
    nf.type = "bandpass";
    nf.frequency.value = 320;
    const ng = c.createGain();
    ng.gain.value = 0.35;
    n.connect(nf).connect(ng).connect(g);
    n.start();
    f.connect(g).connect(this.out);
  }
  private tone(hz: number, to: number, dur: number, vol: number, type: OscillatorType = "square", at = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(hz, t);
    o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  private hiss(hz: number, to: number, dur: number, vol: number, at = 0, q = 1) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime + at;
    const s = this.ctx.createBufferSource();
    s.buffer = this.noise;
    const f = this.ctx.createBiquadFilter();
    f.type = "bandpass";
    f.Q.value = q;
    f.frequency.setValueAtTime(hz, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.out);
    s.start(t, Math.random());
    s.stop(t + dur);
  }

  key() {
    this.hiss(2600 + Math.random() * 1400, 1200, 0.035, 0.28, 0, 2);
    this.tone(170 + Math.random() * 40, 90, 0.03, 0.08, "triangle");
  }
  scan(i: number) {
    this.tone(620 + i * 90, 700 + i * 90, 0.05, 0.09);
  }
  right() {
    [523, 659, 784, 1047].forEach((n, i) => this.tone(n, n, 0.13, 0.13, "square", i * 0.06));
    this.hiss(600, 5000, 0.35, 0.12);
  }
  /** one sound for each weapon */
  weapon(kind: number) {
    if (kind === 0) for (let i = 0; i < 5; i++) this.tone(1500, 220, 0.16, 0.12, "sawtooth", i * 0.11), this.hiss(900, 160, 0.2, 0.3, i * 0.11 + 0.24);
    else if (kind === 1) for (let i = 0; i < 6; i++) this.hiss(5200 - i * 300, 900, 0.09, 0.42, i * 0.08, 0.6), this.tone(90 + (i % 3) * 60, 40, 0.1, 0.2, "square", i * 0.08);
    else if (kind === 2) this.tone(150, 26, 1.1, 0.55, "sine"), this.hiss(260, 60, 1, 0.8, 0, 0.6), this.hiss(3000, 200, 0.5, 0.25);
    else this.tone(110, 520, 0.85, 0.26, "sawtooth"), this.tone(220, 1040, 0.85, 0.12, "square"), this.hiss(500, 6000, 0.85, 0.3), this.tone(120, 28, 0.8, 0.5, "sine", 0.7);
  }
  power() {
    [660, 880, 1320].forEach((n, i) => this.tone(n, n * 1.02, 0.12, 0.13, "triangle", i * 0.07));
  }
  wrong() {
    this.tone(190, 60, 0.4, 0.28, "sawtooth");
    this.tone(143, 48, 0.4, 0.2, "square", 0.03);
    this.groan(0.12);
  }
  groan(at = 0) {
    const f = 75 + Math.random() * 35;
    this.tone(f, f * 0.62, 0.9, 0.16, "sawtooth", at);
    this.hiss(420, 210, 0.9, 0.14, at, 3);
  }
  door() {
    this.hiss(90, 260, 1.5, 0.9, 0, 0.7);
    this.tone(55, 38, 1.4, 0.3, "sawtooth");
    for (let i = 0; i < 4; i++) this.tone(300, 70, 0.09, 0.3, "square", i * 0.13);
  }
  win() {
    [392, 523, 659, 784, 1047, 1319].forEach((n, i) => this.tone(n, n, 0.26, 0.12, "square", 0.2 + i * 0.09));
  }
  caught() {
    this.tone(320, 32, 1.3, 0.35, "sawtooth");
    this.groan(0.1);
    this.groan(0.35);
    this.hiss(1400, 90, 1.2, 0.5);
  }
  /** Heartbeat and groans that speed up as the zombies get close. */
  danger(level: number, dt: number) {
    if (this.drone && this.ctx) this.drone.gain.setTargetAtTime(0.05 + level * 0.1, this.ctx.currentTime, 0.4);
    if (level < 0.45) return;
    this.beat -= dt;
    if (this.beat <= 0) {
      this.beat = 1.15 - level * 0.65;
      this.tone(58, 36, 0.13, 0.55, "sine");
      this.tone(50, 32, 0.13, 0.4, "sine", 0.17);
      if (Math.random() < 0.3) this.groan(0.2);
    }
  }
}
