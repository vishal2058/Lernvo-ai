import * as THREE from "three";

// Cartoon characters built from simple rounded shapes, with flat "toon" shading and ink outlines.
const ramp = (() => {
  let t: THREE.DataTexture | null = null;
  return () => {
    if (!t) {
      t = new THREE.DataTexture(new Uint8Array([70, 150, 215, 255]), 4, 1, THREE.RedFormat);
      t.minFilter = t.magFilter = THREE.NearestFilter;
      t.needsUpdate = true;
    }
    return t;
  };
})();
export const toon = (color: number, extra: THREE.MeshToonMaterialParameters = {}) => new THREE.MeshToonMaterial({ color, gradientMap: ramp(), ...extra });

function inkMaterial(width: number) {
  const m = new THREE.MeshBasicMaterial({ color: 0x0a0713, side: THREE.BackSide });
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n transformed += normalize(normal) * ${width.toFixed(3)};`);
  };
  return m;
}
const INK = inkMaterial(0.017);

const ball = new THREE.SphereGeometry(1, 28, 20);
const capsules = new Map<string, THREE.CapsuleGeometry>();
const capsule = (r: number, l: number) => {
  const k = `${r},${l}`;
  if (!capsules.has(k)) capsules.set(k, new THREE.CapsuleGeometry(r, l, 6, 16));
  return capsules.get(k)!;
};

type V3 = [number, number, number];
function add(parent: THREE.Object3D, geo: THREE.BufferGeometry, mat: THREE.Material, pos: V3, scale: V3 | number = 1, rot: V3 = [0, 0, 0], ink = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  if (typeof scale === "number") m.scale.setScalar(scale);
  else m.scale.set(...scale);
  m.rotation.set(...rot);
  m.castShadow = true;
  if (ink) {
    const o = new THREE.Mesh(geo, INK);
    // Keep the line the same thickness on scaled shapes.
    const s = m.scale;
    if (geo === ball) o.scale.set(1 + 0.017 / s.x - 0.017, 1 + 0.017 / s.y - 0.017, 1 + 0.017 / s.z - 0.017);
    m.add(o);
  }
  parent.add(m);
  return m;
}
const pivot = (parent: THREE.Object3D, ...p: V3) => {
  const g = new THREE.Group();
  g.position.set(...p);
  parent.add(g);
  return g;
};

type Limb = { top: THREE.Group; mid: THREE.Group };
function arm(body: THREE.Object3D, side: number, sleeve: THREE.Material, skin: THREE.Material, ink: boolean): Limb {
  const top = pivot(body, side * 0.29, 0.43, 0.02);
  add(top, capsule(0.095, 0.2), sleeve, [0, -0.14, 0], 1, [0, 0, 0], ink);
  const mid = pivot(top, 0, -0.29, 0);
  add(mid, capsule(0.085, 0.17), sleeve, [0, -0.11, 0], 1, [0, 0, 0], ink);
  add(mid, ball, skin, [0, -0.28, 0], [0.095, 0.1, 0.095], [0, 0, 0], ink);
  return { top, mid };
}
function leg(hips: THREE.Object3D, side: number, cloth: THREE.Material, shoe: THREE.Material, sole: THREE.Material | null, ink: boolean): Limb {
  const top = pivot(hips, side * 0.14, 0, 0);
  add(top, capsule(0.115, 0.2), cloth, [0, -0.17, 0], 1, [0, 0, 0], ink);
  const mid = pivot(top, 0, -0.36, 0);
  add(mid, capsule(0.1, 0.18), cloth, [0, -0.14, 0], 1, [0, 0, 0], ink);
  add(mid, ball, shoe, [0, -0.34, 0.07], [0.125, 0.09, 0.2], [0, 0, 0], ink);
  if (sole) add(mid, ball, sole, [0, -0.385, 0.07], [0.128, 0.045, 0.205], [0, 0, 0], false);
  return { top, mid };
}

export type Mood = "type" | "scan" | "cheer" | "run" | "scared" | "caught";

export class Boy {
  root = new THREE.Group();
  private hips = pivot(this.root, 0, 0.66, 0);
  private body = pivot(this.hips, 0, 0.02, 0);
  private head = pivot(this.body, 0, 0.62, 0.02);
  private armL: Limb;
  private armR: Limb;
  private legL: Limb;
  private legR: Limb;
  private eyes: THREE.Group[] = [];
  private pupils: THREE.Mesh[] = [];
  private brows: THREE.Mesh[] = [];
  private smile: THREE.Mesh;
  private shout: THREE.Mesh;
  private blink = 2;
  private sit = 1;
  mood: Mood = "type";
  /** Goes up with each key press and fades, so the hands follow the typing. */
  energy = 0;
  fear = 0;

  constructor() {
    const skin = toon(0xd99a6c);
    const hoodie = toon(0x2463ff);
    const dark = toon(0x173fae);
    const hair = toon(0x1d1420);
    const pants = toon(0x2a2d45);
    const white = toon(0xffffff);
    const yellow = toon(0xffc629);
    const glow = new THREE.MeshBasicMaterial({ color: 0x5dffc0, toneMapped: false });
    const black = new THREE.MeshBasicMaterial({ color: 0x120b12 });

    // body
    add(this.body, ball, hoodie, [0, 0.27, 0], [0.3, 0.37, 0.235]);
    add(this.body, ball, dark, [0, 0.13, 0.12], [0.19, 0.12, 0.14], [0, 0, 0], false);
    for (const s of [-1, 1]) add(this.body, capsule(0.013, 0.13), yellow, [s * 0.07, 0.41, 0.225], 1, [0.25, 0, s * 0.08], false);
    const badge = add(this.body, new THREE.TorusGeometry(0.045, 0.014, 8, 20), glow, [0.14, 0.33, 0.2], 1, [0.1, 0.5, 0], false);
    badge.castShadow = false;
    // hood resting behind the neck
    add(this.body, new THREE.TorusGeometry(0.2, 0.095, 12, 24), hoodie, [0, 0.55, -0.05], [1.05, 1, 1], [1.25, 0, 0]);

    // head
    const H = this.head;
    add(H, ball, skin, [0, 0.3, 0], [0.37, 0.355, 0.335]);
    add(H, ball, skin, [0, 0.13, 0.05], [0.24, 0.17, 0.24], [0, 0, 0], false);
    for (const s of [-1, 1]) add(H, ball, skin, [s * 0.36, 0.26, 0], [0.065, 0.09, 0.05]);
    add(H, ball, skin, [0, 0.215, 0.345], [0.042, 0.035, 0.04], [0, 0, 0], false);
    // hair: a cap plus spiky tufts swept to one side
    add(H, new THREE.SphereGeometry(1, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hair, [0, 0.33, -0.035], [0.395, 0.375, 0.37], [-0.24, 0, 0]);
    const tuft = new THREE.ConeGeometry(0.12, 0.3, 10);
    const tufts: [V3, V3, number][] = [
      [[-0.2, 0.6, 0.19], [0.9, 0, 0.7], 1],
      [[-0.05, 0.67, 0.2], [0.95, 0, 0.35], 1.15],
      [[0.12, 0.66, 0.19], [0.95, 0, -0.1], 1.1],
      [[0.25, 0.57, 0.15], [0.9, 0, -0.65], 0.95],
      [[0.02, 0.76, 0], [0.2, 0, 0.35], 1.2],
      [[0.2, 0.7, -0.05], [-0.1, 0, -0.4], 1],
      [[-0.22, 0.69, -0.05], [-0.1, 0, 0.6], 1],
      [[0, 0.68, -0.22], [-0.9, 0, 0.1], 1.1],
    ];
    for (const [p, r, s] of tufts) add(H, tuft, hair, p, s, r);
    // headphones
    add(H, new THREE.TorusGeometry(0.4, 0.034, 10, 32, Math.PI), toon(0x20233a), [0, 0.31, -0.03], 1, [0, 0, 0]);
    for (const s of [-1, 1]) {
      add(H, ball, toon(0x20233a), [s * 0.4, 0.28, -0.03], [0.06, 0.125, 0.125]);
      add(H, new THREE.TorusGeometry(0.07, 0.016, 8, 24), glow, [s * 0.458, 0.28, -0.03], 1, [0, Math.PI / 2, 0], false);
    }
    // face
    for (const s of [-1, 1]) {
      const e = pivot(H, s * 0.135, 0.315, 0.285);
      e.rotation.y = s * 0.24;
      add(e, ball, white, [0, 0, 0], [0.093, 0.115, 0.05], [0, 0, 0], false);
      const p = add(e, ball, black, [-s * 0.012, -0.005, 0.04], [0.05, 0.064, 0.022], [0, 0, 0], false);
      add(e, ball, new THREE.MeshBasicMaterial({ color: 0xffffff }), [0.018, 0.028, 0.06], [0.017, 0.02, 0.008], [0, 0, 0], false);
      this.eyes.push(e);
      this.pupils.push(p);
      this.brows.push(add(H, capsule(0.017, 0.09), hair, [s * 0.15, 0.465, 0.305], 1, [0, s * 0.3, Math.PI / 2 - s * 0.16], false));
    }
    this.smile = add(H, new THREE.TorusGeometry(0.075, 0.013, 8, 20, Math.PI * 0.85), black, [0.015, 0.135, 0.298], 1, [-0.2, 0, Math.PI * 1.08], false);
    this.shout = add(H, ball, new THREE.MeshBasicMaterial({ color: 0x5c1420 }), [0, 0.1, 0.285], [0.07, 0.075, 0.03], [-0.2, 0, 0], false);

    this.armL = arm(this.body, -1, hoodie, skin, true);
    this.armR = arm(this.body, 1, hoodie, skin, true);
    const shoe = toon(0xff5a36);
    this.legL = leg(this.hips, -1, pants, shoe, white, true);
    this.legR = leg(this.hips, 1, pants, shoe, white, true);
  }

  update(t: number, dt: number) {
    const k = 1 - Math.exp(-dt * 11);
    const m = this.mood;
    this.energy = Math.max(0, this.energy - dt * 2.2);
    const seated = m === "type" || m === "scan" || m === "scared";
    this.sit += ((seated ? 1 : 0) - this.sit) * (1 - Math.exp(-dt * 9));
    const s = this.sit;
    const e = Math.min(1, this.energy);
    const f = this.fear;

    let hop = 0;
    const L = { a: 0, b: 0, z: 0 };
    const R = { a: 0, b: 0, z: 0 };
    let lt = 0, lk = 0, rt = 0, rk = 0, lean = 0, hx = 0, hy = 0, hz = 0;
    if (m === "type" || m === "scan") {
      const w = m === "scan" ? 0 : 0.1 + e * 0.9;
      L.a = -0.72 + Math.sin(t * 21) * 0.05 * w;
      L.b = -0.95 + Math.sin(t * 23 + 1) * 0.16 * w;
      R.a = -0.72 + Math.sin(t * 19 + 2) * 0.05 * w;
      R.b = -0.95 + Math.sin(t * 25 + 3) * 0.16 * w;
      L.z = 0.16;
      R.z = -0.16;
      if (m === "scan") {
        // sits back with one hand on the enter key
        L.a = -0.35;
        L.b = -1.5;
        lean = -0.09;
      } else lean = 0.09 + e * 0.05;
      // now and then he checks over his shoulder; more often when they are close
      const look = Math.sin(t * (0.5 + f * 0.7)) > 0.93 - f * 0.35 && e < 0.3 ? 1 : 0;
      hy = look ? -1.15 : Math.sin(t * 0.7) * 0.09;
      hx = 0.12 + Math.sin(t * 2) * 0.02 + e * 0.05;
      hz = look ? 0.1 : Math.sin(t * 1.1) * 0.03;
    } else if (m === "scared") {
      L.a = R.a = -2.3;
      L.b = R.b = -1.3;
      L.z = 0.3;
      R.z = -0.3;
      lean = -0.16;
      hz = Math.sin(t * 38) * 0.04;
      hx = -0.12;
    } else if (m === "cheer") {
      hop = Math.abs(Math.sin(t * 7.5)) * 0.34;
      L.a = R.a = -2.95 + Math.sin(t * 15) * 0.14;
      L.b = R.b = -0.25;
      L.z = 0.35;
      R.z = -0.35;
      lt = rt = -hop * 1.3;
      lk = rk = hop * 2.2;
      hx = -0.16;
    } else if (m === "run") {
      const p = t * 13;
      lt = Math.sin(p) * 0.95;
      rt = -lt;
      lk = Math.max(0, Math.cos(p)) * 1.25 + 0.2;
      rk = Math.max(0, -Math.cos(p)) * 1.25 + 0.2;
      L.a = -Math.sin(p) * 1.0;
      R.a = Math.sin(p) * 1.0;
      L.b = R.b = -1.35;
      lean = 0.24;
      hop = Math.abs(Math.sin(p)) * 0.07;
      hx = -0.12;
    } else {
      L.a = R.a = -2.6 + Math.sin(t * 25) * 0.4;
      L.z = 0.6;
      R.z = -0.6;
      lt = -1.2;
      rt = -1.0;
      lk = rk = 1.2;
      lean = -0.5;
      hz = Math.sin(t * 25) * 0.1;
    }
    const seatT = -1.5 + Math.sin(t * 5) * 0.02;
    const set = (o: THREE.Object3D, x: number, z = 0) => {
      o.rotation.x += (x - o.rotation.x) * k;
      o.rotation.z += (z - o.rotation.z) * k;
    };
    set(this.armL.top, L.a, -L.z);
    set(this.armR.top, R.a, -R.z);
    set(this.armL.mid, L.b, 0);
    set(this.armR.mid, R.b, 0);
    set(this.legL.top, lt * (1 - s) + seatT * s);
    set(this.legR.top, rt * (1 - s) + seatT * s);
    set(this.legL.mid, lk * (1 - s) + 1.5 * s);
    set(this.legR.mid, rk * (1 - s) + 1.5 * s);
    set(this.body, lean);
    this.head.rotation.x += (hx - this.head.rotation.x) * k;
    this.head.rotation.y += (hy - this.head.rotation.y) * k;
    this.head.rotation.z += (hz - this.head.rotation.z) * k;
    this.body.scale.y = 1 + Math.sin(t * 2.4) * 0.012;
    this.hips.position.y = 0.66 * s + 0.77 * (1 - s) + hop;

    // face
    this.blink -= dt;
    if (this.blink < -0.12) this.blink = 1.6 + Math.random() * 3;
    const wide = m === "scared" || m === "caught" ? 1.25 : 1 + f * 0.12;
    const open = this.blink < 0 ? 0.08 : wide;
    for (const x of this.eyes) x.scale.y += (open - x.scale.y) * Math.min(1, dt * 30);
    for (const p of this.pupils) p.position.y = m === "type" ? -0.028 : 0;
    const worry = m === "scared" || m === "caught" ? 1 : m === "cheer" ? -0.4 : f * 0.8;
    this.brows.forEach((b, i) => {
      const sd = i ? 1 : -1;
      b.rotation.z += (Math.PI / 2 - sd * 0.16 + sd * worry * 0.5 - b.rotation.z) * k;
      b.position.y += (0.465 + Math.max(0, worry) * 0.035 - b.position.y) * k;
    });
    const yell = m === "scared" || m === "caught" || m === "cheer";
    this.shout.visible = yell;
    this.smile.visible = !yell;
  }
}

let stripes: THREE.CanvasTexture | null = null;
function prisonCloth() {
  if (stripes) return stripes;
  const c = document.createElement("canvas");
  c.width = 32;
  c.height = 128;
  const g = c.getContext("2d")!;
  g.fillStyle = "#d8d0bd";
  g.fillRect(0, 0, 32, 128);
  g.fillStyle = "#3b3a4c";
  for (let y = 0; y < 128; y += 32) g.fillRect(0, y, 32, 16);
  stripes = new THREE.CanvasTexture(c);
  stripes.colorSpace = THREE.SRGBColorSpace;
  return stripes;
}

export class Zombie {
  root = new THREE.Group();
  private hips = pivot(this.root, 0, 0.78, 0);
  private body = pivot(this.hips, 0, 0.02, 0);
  private head = pivot(this.body, 0, 0.6, 0.06);
  private jaw: THREE.Mesh;
  private armL: Limb;
  private armR: Limb;
  private legL: Limb;
  private legR: Limb;
  private phase = Math.random() * 6;
  private speed = 0.85 + Math.random() * 0.35;
  stun = 0;

  constructor(seed: number, ink: boolean) {
    const greens = [0x86c25c, 0x6fb07a, 0x9bbf52, 0x64a98f];
    const skin = toon(greens[seed % 4]);
    const skinDark = toon(0x4d7a45);
    const cloth = toon(0xffffff, { map: prisonCloth() });
    const plain = toon(seed % 2 ? 0x4b4a5e : 0x7b5a3c);
    const eye = new THREE.MeshBasicMaterial({ color: seed % 3 ? 0xffe14d : 0xff5a3c, toneMapped: false });
    const black = new THREE.MeshBasicMaterial({ color: 0x160d14 });

    add(this.body, ball, cloth, [0, 0.27, 0], [0.3, 0.38, 0.22], [0, 0, 0], ink);
    add(this.head, ball, skin, [0, 0.27, 0], [0.33, 0.34, 0.3], [0, 0, 0], ink);
    for (const s of [-1, 1]) {
      const big = s === (seed % 2 ? 1 : -1) ? 1.25 : 0.9;
      add(this.head, ball, skinDark, [s * 0.13, 0.31, 0.235], [0.1 * big, 0.1 * big, 0.07], [0, 0, 0], false);
      add(this.head, ball, eye, [s * 0.13, 0.31, 0.275], [0.058 * big, 0.058 * big, 0.045], [0, 0, 0], false);
      add(this.head, ball, black, [s * 0.13, 0.305, 0.316], 0.019, [0, 0, 0], false);
      add(this.head, ball, skin, [s * 0.32, 0.24, -0.02], [0.06, 0.08, 0.04], [0, 0, 0], false);
    }
    this.jaw = add(this.head, ball, black, [0, 0.09, 0.23], [0.13, 0.06, 0.07], [0, 0, 0], false);
    const tooth = new THREE.BoxGeometry(0.035, 0.045, 0.02);
    const bone = toon(0xfff3cf);
    add(this.head, tooth, bone, [-0.05, 0.125, 0.3], 1, [0, 0, 0.1], false);
    add(this.head, tooth, bone, [0.045, 0.12, 0.3], 1, [0, 0, -0.15], false);
    const hair = toon([0x2c2433, 0x5a3a24, 0x3b4a3a][seed % 3]);
    const cone = new THREE.ConeGeometry(0.07, 0.2, 7);
    for (let i = 0; i < 4 + (seed % 3); i++) add(this.head, cone, hair, [-0.16 + i * 0.085, 0.6 - Math.abs(i - 2) * 0.03, -0.02 + (i % 2) * 0.08], 1, [0.2, 0, 0.5 - i * 0.25], false);

    this.armL = arm(this.body, -1, cloth, skin, ink);
    this.armR = arm(this.body, 1, seed % 2 ? cloth : skin, skin, ink);
    this.legL = leg(this.hips, -1, plain, skinDark, null, ink);
    this.legR = leg(this.hips, 1, plain, skinDark, null, ink);
    const s = 0.98 + (seed % 5) * 0.05;
    this.root.scale.set(s, s * (1 + (seed % 3) * 0.04), s);
  }

  /** walk: 0 stands swaying, 1 shuffles, 2 lunges */
  update(t: number, dt: number, walk: number) {
    this.stun = Math.max(0, this.stun - dt);
    const w = this.stun > 0 ? 0 : walk;
    const p = t * 3.6 * this.speed * (1 + Math.max(0, w - 1) * 1.6) + this.phase;
    const amp = 0.12 + Math.min(1, w) * 0.42;
    this.legL.top.rotation.x = Math.sin(p) * amp;
    this.legR.top.rotation.x = -Math.sin(p) * amp * 0.6;
    this.legL.mid.rotation.x = Math.max(0, Math.cos(p)) * amp * 1.2;
    this.legR.mid.rotation.x = 0.12;
    const st = Math.min(1, this.stun * 2);
    this.body.rotation.set(0.16 - st * 0.7 + Math.max(0, w - 1) * 0.2, Math.sin(p) * 0.13, Math.sin(p + 0.6) * 0.12);
    this.head.rotation.set(-0.1 + Math.sin(t * 1.3 + this.phase) * 0.12 - st * 0.4, Math.sin(t * 0.7 + this.phase) * 0.2, 0.18 + Math.sin(p * 0.5) * 0.2);
    this.armL.top.rotation.x = -1.35 + Math.sin(p) * 0.17 + st * 1.6;
    this.armR.top.rotation.x = -1.15 - Math.sin(p) * 0.2 + st * 1.4;
    this.armL.mid.rotation.x = -0.25 + Math.sin(t * 2 + this.phase) * 0.15;
    this.armR.mid.rotation.x = -0.5;
    this.hips.position.y = 0.78 + Math.abs(Math.cos(p)) * 0.045 * Math.min(1, w + 0.2);
    this.jaw.scale.y = 0.05 + (Math.sin(t * 2.3 + this.phase) * 0.5 + 0.5) * 0.045 + Math.max(0, w - 1) * 0.04;
  }
}
