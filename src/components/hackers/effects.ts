import * as THREE from "three";
import { rand, ringGlow, softGlow } from "./kit";

const V = () => new THREE.Vector3();
const additive = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false } as const;

/** One pool of glowing dots for sparks, bursts and explosions. */
export class Sparks {
  points: THREE.Points;
  private vel: Float32Array;
  private life: Float32Array;
  private next = 0;
  private pos: THREE.BufferAttribute;
  private data: THREE.BufferAttribute;
  private col: THREE.BufferAttribute;
  constructor(private n: number) {
    const g = new THREE.BufferGeometry();
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.col = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
    this.data = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
    g.setAttribute("position", this.pos);
    g.setAttribute("tint", this.col);
    g.setAttribute("d", this.data);
    this.vel = new Float32Array(n * 4);
    this.life = new Float32Array(n);
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      ...additive,
      uniforms: { map: { value: softGlow() } },
      vertexShader: "attribute vec3 tint; attribute vec2 d; varying vec3 c; varying float a; void main(){ c = tint; a = d.x; vec4 q = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * q; gl_PointSize = d.x > 0. ? min(90., d.y * 420. / -q.z) : 0.; }",
      fragmentShader: "uniform sampler2D map; varying vec3 c; varying float a; void main(){ float m = texture2D(map, gl_PointCoord).a; gl_FragColor = vec4(c * (1. + m), m * min(1., a * 1.6)); }",
    }));
    this.points.frustumCulled = false;
  }
  burst(at: THREE.Vector3, count: number, color: THREE.Color, speed: number, size = 0.07, gravity = 4, up = 0.6) {
    for (let i = 0; i < count; i++) {
      const k = (this.next = (this.next + 1) % this.n);
      const v = new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.25 + Math.random() * 0.75));
      this.vel.set([v.x, v.y + up * speed * 0.5, v.z, gravity], k * 4);
      this.pos.setXYZ(k, at.x, at.y, at.z);
      this.col.setXYZ(k, color.r, color.g, color.b);
      this.life[k] = 0.55 + Math.random() * 0.8;
      this.data.setXY(k, 1, size * (0.4 + Math.random()));
    }
    this.col.needsUpdate = true;
  }
  update(dt: number) {
    const drag = Math.exp(-dt * 1.4);
    for (let k = 0; k < this.n; k++) {
      const a = this.data.getX(k);
      if (a <= 0) continue;
      const j = k * 4;
      this.vel[j + 1] -= this.vel[j + 3] * dt;
      for (let i = 0; i < 3; i++) this.vel[j + i] *= drag;
      let y = this.pos.getY(k) + this.vel[j + 1] * dt;
      if (y < 0.03) (y = 0.03), (this.vel[j + 1] *= -0.4);
      this.pos.setXYZ(k, this.pos.getX(k) + this.vel[j] * dt, y, this.pos.getZ(k) + this.vel[j + 2] * dt);
      this.data.setX(k, a - dt / this.life[k]);
    }
    this.pos.needsUpdate = this.data.needsUpdate = true;
  }
}

const SEG = 18;
/** A jagged line of electricity that always faces the camera. */
class Arc {
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  life = 0;
  private from = V();
  private to = V();
  private width = 0.05;
  private wild = 0.25;
  private redraw = 0;
  constructor() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(SEG * 6), 3));
    const idx: number[] = [];
    for (let i = 0; i < SEG - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ ...additive, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }
  fire(a: THREE.Vector3, b: THREE.Vector3, color: THREE.Color, life: number, width = 0.05, wild = 0.25) {
    this.from.copy(a);
    this.to.copy(b);
    this.life = life;
    this.width = width;
    this.wild = wild;
    this.redraw = 0;
    this.mesh.material.color.copy(color).multiplyScalar(1.7);
    this.mesh.visible = true;
  }
  update(dt: number, eye: THREE.Vector3) {
    if (this.life <= 0) return;
    this.life -= dt;
    if (this.life <= 0) {
      this.mesh.visible = false;
      return;
    }
    this.mesh.material.opacity = Math.min(1, this.life * 6);
    this.redraw -= dt;
    if (this.redraw > 0) return;
    this.redraw = 0.045;
    const p = this.mesh.geometry.attributes.position as THREE.BufferAttribute;
    const d = V().subVectors(this.to, this.from);
    const side = V().crossVectors(d, V().subVectors(eye, this.from)).normalize();
    const up = V().crossVectors(side, d).normalize();
    for (let i = 0; i < SEG; i++) {
      const u = i / (SEG - 1);
      const j = Math.sin(u * Math.PI) * this.wild;
      const q = V().copy(this.from).addScaledVector(d, u).addScaledVector(side, (Math.random() - 0.5) * 2 * j).addScaledVector(up, (Math.random() - 0.5) * 2 * j);
      const w = this.width * (0.5 + Math.random() * 0.7) * (0.35 + Math.sin(u * Math.PI) * 0.65);
      p.setXYZ(i * 2, q.x + side.x * w, q.y + side.y * w, q.z + side.z * w);
      p.setXYZ(i * 2 + 1, q.x - side.x * w, q.y - side.y * w, q.z - side.z * w);
    }
    p.needsUpdate = true;
  }
}

type Shot = { m: THREE.Sprite; a: THREE.Vector3; b: THREE.Vector3; t: number; dur: number; wait: number; land: () => void };
export type Target = { at: THREE.Vector3; hit: (power: number) => void };
const CYAN = new THREE.Color(0x39d7ff);
const VIOLET = new THREE.Color(0xa56bff);
const GOLD = new THREE.Color(0xffc04a);
const WHITE = new THREE.Color(0xe8fbff);
export const WEAPONS = ["Pulse bolts", "Chain lightning", "Shockwave", "Mega beam"];

/** What the laptop fires when an answer is right. Each lock of a level has its own weapon. */
export class Weapons {
  root = new THREE.Group();
  sparks: Sparks;
  light = new THREE.PointLight(0x39d7ff, 0, 12, 1.5);
  private arcs: Arc[] = [];
  private shots: Shot[] = [];
  private waves: { m: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>; t: number; dur: number; size: number }[] = [];
  private beam: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private core: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private beamT = 0;
  private eye = V();
  private timers: { t: number; f: () => void }[] = [];
  constructor(lite: boolean) {
    this.sparks = new Sparks(lite ? 420 : 900);
    this.root.add(this.sparks.points, this.light);
    for (let i = 0; i < 16; i++) {
      const a = new Arc();
      this.arcs.push(a);
      this.root.add(a.mesh);
    }
    const map = softGlow(0.35);
    for (let i = 0; i < 8; i++) {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ ...additive, map, color: CYAN }));
      m.visible = false;
      this.root.add(m);
      this.shots.push({ m, a: V(), b: V(), t: 0, dur: 1, wait: 0, land: () => {} });
    }
    const ring = new THREE.PlaneGeometry(2.4, 2.4);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(ring, new THREE.MeshBasicMaterial({ ...additive, map: ringGlow(), side: THREE.DoubleSide }));
      m.visible = false;
      this.root.add(m);
      this.waves.push({ m, t: 9, dur: 1, size: 7 });
    }
    const cyl = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2);
    this.beam = new THREE.Mesh(cyl, new THREE.MeshBasicMaterial({ ...additive, color: CYAN, side: THREE.DoubleSide, opacity: 0.22 }));
    this.core = new THREE.Mesh(cyl, new THREE.MeshBasicMaterial({ ...additive, color: WHITE }));
    this.beam.visible = this.core.visible = false;
    this.root.add(this.beam, this.core);
  }
  private after(t: number, f: () => void) {
    this.timers.push({ t, f });
  }
  arc(a: THREE.Vector3, b: THREE.Vector3, color: THREE.Color, life = 0.35, width = 0.05, wild = 0.25) {
    const x = this.arcs.find((q) => q.life <= 0) ?? this.arcs[0];
    x.fire(a, b, color, life, width, wild);
  }
  wave(at: THREE.Vector3, color: THREE.Color, size: number, dur: number, stand = false) {
    const w = this.waves.find((q) => q.t >= q.dur) ?? this.waves[0];
    Object.assign(w, { t: 0, dur, size });
    w.m.position.copy(at);
    if (stand) w.m.lookAt(this.eye);
    else w.m.rotation.set(-Math.PI / 2, 0, 0);
    w.m.material.color.copy(color).multiplyScalar(1.6);
    w.m.visible = true;
  }
  private flash(at: THREE.Vector3, color: THREE.Color, power: number) {
    this.light.position.copy(at);
    this.light.color.copy(color);
    this.light.intensity = Math.max(this.light.intensity, power);
  }
  fire(kind: number, from: THREE.Vector3, targets: Target[], calm: boolean) {
    const n = calm ? 0.4 : 1;
    this.sparks.burst(from, 26 * n, WHITE, 2.4, 0.05, 2);
    if (kind === 0)
      targets.slice(0, 6).forEach((t, i) => {
        const s = this.shots.find((q) => !q.m.visible && q.wait <= 0) ?? this.shots[i];
        s.a.copy(from);
        s.b.copy(t.at);
        s.t = 0;
        s.wait = i * 0.11 + 0.001;
        s.dur = 0.26;
        s.m.material.color.copy(CYAN).multiplyScalar(2);
        s.land = () => {
          this.sparks.burst(t.at, 34 * n, CYAN, 4.2, 0.08);
          this.flash(t.at, CYAN, 26);
          t.hit(0.75);
        };
      });
    else if (kind === 1) {
      let prev = from;
      targets.slice(0, 5).forEach((t, i) => {
        const a = prev.clone(), b = t.at.clone();
        this.after(i * 0.08, () => {
          this.arc(a, b, VIOLET, 0.7, 0.03, 0.2);
          this.arc(a, b, WHITE, 0.55, 0.012, 0.14);
          this.arc(a, b, VIOLET, 0.4, 0.008, 0.45);
          this.sparks.burst(b, 30 * n, VIOLET, 3.6, 0.075);
          this.flash(b, VIOLET, 30);
          t.hit(0.95);
        });
        prev = b;
      });
    } else if (kind === 2) {
      const at = new THREE.Vector3(from.x, 0.35, 0);
      for (let i = 0; i < 3; i++) this.after(i * 0.13, () => this.wave(at, i % 2 ? WHITE : GOLD, 9, 0.75));
      this.sparks.burst(at, 90 * n, GOLD, 7, 0.07, 3, 0.3);
      this.flash(at.clone().setY(1.4), GOLD, 45);
      targets.forEach((t) => this.after(Math.min(0.5, Math.abs(t.at.z) * 0.06), () => (t.hit(1.25), this.sparks.burst(t.at, 14 * n, GOLD, 3, 0.07))));
    } else {
      const t0 = targets[0]?.at ?? new THREE.Vector3(0, 1.2, -6);
      this.beamT = 0.85;
      for (const b of [this.beam, this.core]) {
        b.position.copy(from);
        b.lookAt(t0);
        b.visible = true;
        b.userData.len = from.distanceTo(t0) + 1.5;
      }
      this.flash(t0, CYAN, 60);
      for (let i = 0; i < 4; i++) this.after(i * 0.16, () => (this.sparks.burst(t0, 45 * n, i % 2 ? WHITE : CYAN, 6.5, 0.09), this.arc(from, t0.clone().add(new THREE.Vector3((rand() - 0.5) * 1.5, rand(), 0)), CYAN, 0.3, 0.02, 0.3)));
      this.wave(t0, CYAN, 4, 0.7, true);
      targets.forEach((t, i) => this.after(0.06 + i * 0.05, () => t.hit(1.5)));
    }
  }
  /** The gate blows open. */
  blast(at: THREE.Vector3, color: THREE.Color, calm: boolean) {
    this.sparks.burst(at, calm ? 60 : 170, color, 7, 0.1, 5);
    this.sparks.burst(at, calm ? 20 : 70, WHITE, 4, 0.06, 2);
    this.wave(at, color, 4, 0.8, true);
    this.flash(at, color, 70);
  }
  update(dt: number, eye: THREE.Vector3) {
    this.eye.copy(eye);
    this.timers = this.timers.filter((x) => {
      x.t -= dt;
      if (x.t <= 0) x.f();
      return x.t > 0;
    });
    for (const a of this.arcs) a.update(dt, eye);
    for (const s of this.shots) {
      if (s.wait > 0) {
        s.wait -= dt;
        if (s.wait <= 0) s.m.visible = true;
        continue;
      }
      if (!s.m.visible) continue;
      s.t += dt / s.dur;
      const u = Math.min(1, s.t);
      s.m.position.lerpVectors(s.a, s.b, u);
      s.m.position.y += Math.sin(u * Math.PI) * 0.35;
      s.m.scale.setScalar(0.75 + Math.sin(s.t * 20) * 0.1);
      this.sparks.burst(s.m.position, 1, CYAN, 0.5, 0.09, 0);
      if (u >= 1) {
        s.m.visible = false;
        s.land();
      }
    }
    for (const w of this.waves) {
      if (w.t >= w.dur) continue;
      w.t += dt;
      const u = Math.min(1, w.t / w.dur);
      const k = 0.3 + (1 - (1 - u) * (1 - u)) * w.size;
      w.m.scale.set(k, k, 1);
      w.m.material.opacity = 1 - u;
      w.m.visible = u < 1;
    }
    if (this.beamT > 0) {
      this.beamT -= dt;
      const k = Math.min(1, this.beamT * 4) * (0.85 + Math.random() * 0.3);
      this.beam.scale.set(0.2 * k, 0.2 * k, this.beam.userData.len as number);
      this.core.scale.set(0.045 * k, 0.045 * k, this.beam.userData.len as number);
      if (this.beamT <= 0) this.beam.visible = this.core.visible = false;
    }
    this.light.intensity *= Math.exp(-dt * 5);
    this.sparks.update(dt);
  }
}
