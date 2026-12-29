import * as THREE from "three";
import { halo } from "./kit";
import { Rig, rimLight, skinSet, type Look, type Model } from "./model";

export type Mood = "type" | "scan" | "cheer" | "run" | "scared" | "caught" | "tied" | "leap" | "aim" | "bitten" | "limp";
/** Blood that soaks into the neck and runs down the clothes. The bite is on the side of the neck nearest the camera. */
export const SOAK = `
  { vec3 d = vRest - vec3(.055, 1.425, .03); d.y *= d.y < 0. ? .42 : 1.5;
    float n = sin(vRest.x * 95. + sin(vRest.y * 40.)) * .016 + sin(vRest.x * 41. + vRest.z * 60.) * .02;
    float s = smoothstep(stain, stain - .035, length(d) + n) * step(.001, stain);
    float wet = pow(clamp(dot(normal, normalize(vec3(.35, .5, .8))), 0., 1.), 24.);
    outgoingLight = mix(outgoingLight, vec3(.17, .002, .006) * (.4 + min(dot(outgoingLight, vec3(.4)), .9)) + wet * vec3(.1, .015, .015), s * .97); }`;
/** Dried blood round the mouth and on the hands of every zombie. */
const FED = `
  { float n = sin(vRest.x * 120.) * .012 + sin(vRest.y * 90. + vRest.x * 50.) * .01;
    float m = smoothstep(.075, .035, length((vRest - vec3(0., 1.515, .1)) * vec3(1., .75, .8)) + n);
    float h = smoothstep(.5, .54, abs(vRest.x) + n);
    outgoingLight = mix(outgoingLight, vec3(.16, .004, .006) * (.3 + dot(outgoingLight, vec3(.6))), max(m, h * .8) * .9); }`;
const { lerp } = THREE.MathUtils;
const ease = (dt: number, speed: number) => 1 - Math.exp(-dt * speed);

let iris: THREE.CanvasTexture | null = null;
function irisTexture() {
  if (iris) return iris;
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f1eeea";
  g.fillRect(0, 0, 256, 256);
  for (const [r, col] of [[45, "#1c0f09"], [41, "#5a2f18"], [31, "#84502a"], [20, "#080505"]] as const) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(128, 128, r, 0, 7);
    g.fill();
  }
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(143, 110, 9, 0, 7);
  g.fill();
  iris = new THREE.CanvasTexture(c);
  iris.colorSpace = THREE.SRGBColorSpace;
  iris.anisotropy = 4;
  return iris;
}

/** The boy, and the prisoners he saves. Faces +z. */
export class Person {
  root: THREE.Group;
  mood: Mood = "type";
  /** Goes up with each key press and fades, so the hands follow the typing. */
  energy = 0;
  fear = 0;
  rig: Rig;
  private eyes: THREE.Mesh[] = [];
  private lids: THREE.Mesh[] = [];
  private blink = 2;
  private sit = 1;
  private brow = 0;
  private low = 0;

  constructor(model: Model, skin: number, eyeSize: number, look?: Look) {
    this.rig = new Rig(model, skinSet(look), true);
    this.root = this.rig.root;
    const head = this.rig.bone.head;
    const r = 0.0278 * eyeSize;
    const ball = new THREE.SphereGeometry(r, 28, 20);
    ball.rotateY(-Math.PI / 2);
    const cap = new THREE.SphereGeometry(r * 1.045, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    const em = new THREE.MeshStandardMaterial({ map: irisTexture(), roughness: 0.12 });
    const lm = rimLight(new THREE.MeshStandardMaterial({ color: skin, roughness: 0.65 }), 0.3);
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(ball, em);
      e.position.set(s * 0.0425, 1.596 - 1.455, 0.0835 + 0.005);
      const l = new THREE.Mesh(cap, lm);
      l.position.copy(e.position);
      l.rotation.z = -s * 0.12;
      head.add(e, l);
      this.eyes.push(e);
      this.lids.push(l);
    }
  }

  update(t: number, dt: number) {
    const k = ease(dt, 11);
    const m = this.mood;
    const B = this.rig.bone;
    this.energy = Math.max(0, this.energy - dt * 2.2);
    const seated = m === "type" || m === "scan" || m === "scared" || m === "aim";
    this.sit += ((seated ? 1 : 0) - this.sit) * ease(dt, 9);
    const s = this.sit;
    const e = Math.min(1, this.energy);
    const f = this.fear;
    let hop = 0, lt = 0, lk = 0, rt = 0, rk = 0, lean = 0, hx = 0, hy = 0, hz = 0, twist = 0, look = 0, low = 0;
    const L = { a: 0, b: 0, z: 0.1, w: 0, r: 0 };
    const R = { a: 0, b: 0, z: 0.1, w: 0, r: 0 };
    if (m === "type" || m === "scan" || m === "aim") {
      const w = m === "scan" ? 0.05 : 0.12 + e * 0.9;
      lean = 0.2 + e * 0.05;
      L.a = -0.66 + Math.sin(t * 21) * 0.03 * w;
      R.a = -0.66 + Math.sin(t * 19 + 2) * 0.03 * w;
      L.b = -0.86 + Math.sin(t * 23 + 1) * 0.09 * w;
      R.b = -0.86 + Math.sin(t * 25 + 3) * 0.09 * w;
      L.z = R.z = -0.1;
      L.r = R.r = 1.25;
      L.w = R.w = -0.1 + Math.sin(t * 27) * 0.12 * w;
      if (m === "scan") {
        lean = 0.1;
        R.a = -0.62;
        R.b = -1.0;
        L.a = -0.75;
      }
      if (m === "aim") {
        // throws an arm out behind him while the laptop fires
        lean = 0.06;
        twist = 0.5;
        R.a = -1.75;
        R.b = -0.12;
        R.z = 0.75;
        R.w = -0.5;
        hy = 0.35;
      }
      // now and then he checks over his shoulder; more often when they are close
      look = m === "type" && Math.sin(t * (0.5 + f * 0.7)) > 0.94 - f * 0.3 && e < 0.3 ? 1 : 0;
      if (m !== "aim") hy = look ? -1.05 : Math.sin(t * 0.7) * 0.07;
      hx = 0.02 + Math.sin(t * 2) * 0.015 + e * 0.04;
      hz = look ? 0.06 : Math.sin(t * 1.1) * 0.02;
    } else if (m === "scared") {
      L.a = R.a = -1.5;
      L.b = R.b = -2.0;
      L.z = R.z = 0.25;
      L.r = R.r = 0.8;
      lean = -0.1;
      hz = Math.sin(t * 38) * 0.035;
      hx = -0.08;
    } else if (m === "cheer") {
      hop = Math.abs(Math.sin(t * 7)) * 0.2;
      L.a = R.a = -2.8 + Math.sin(t * 14) * 0.14;
      L.b = R.b = -0.45;
      L.z = R.z = 0.3;
      lt = rt = -hop * 1.6;
      lk = rk = hop * 2.8;
      hx = -0.14;
    } else if (m === "run") {
      const p = t * 11.5;
      lt = Math.sin(p) * 0.95 - 0.2;
      rt = -Math.sin(p) * 0.95 - 0.2;
      lk = Math.max(0, Math.cos(p)) * 1.35 + 0.3;
      rk = Math.max(0, -Math.cos(p)) * 1.35 + 0.3;
      L.a = -Math.sin(p) * 0.95 - 0.1;
      R.a = Math.sin(p) * 0.95 - 0.1;
      L.b = R.b = -1.55;
      twist = Math.sin(p) * 0.16;
      lean = 0.26;
      hop = Math.abs(Math.cos(p)) * 0.06 - 0.03;
      hx = -0.16;
    } else if (m === "leap") {
      lt = -1.35;
      rt = 0.75;
      lk = 0.75;
      rk = 0.7;
      L.a = 0.9;
      R.a = -2.5;
      L.b = -0.5;
      R.b = -0.25;
      L.z = 0.7;
      R.z = 0.35;
      lean = 0.38;
      hx = -0.3;
    } else if (m === "tied") {
      // hands behind the back, struggling against the rope
      const pull = Math.max(0, Math.sin(t * 0.9)) * Math.sin(t * 16) * 0.05;
      L.a = R.a = 0.5;
      L.b = -0.35;
      R.b = -0.35;
      L.z = R.z = -0.12;
      lean = 0.05 + pull;
      twist = pull * 1.6;
      hx = 0.12 + Math.sin(t * 1.3) * 0.06;
      hy = 0.25 + Math.sin(t * 0.8) * 0.4;
      hz = Math.sin(t * 1.1) * 0.06;
      lt = rt = -0.05;
      lk = rk = 0.1;
    } else if (m === "caught") {
      // jumps up from the crate, hands out, looking back at them
      L.a = -1.15 + Math.sin(t * 23) * 0.06;
      R.a = -0.95 + Math.sin(t * 27) * 0.06;
      L.b = R.b = -1.35;
      L.z = R.z = 0.45;
      lt = -0.25;
      rt = 0.12;
      lk = rk = 0.3;
      lean = 0.12;
      twist = 0.45;
      hy = 0.75;
      hx = -0.05;
      low = 0.03;
    } else if (m === "bitten") {
      // back arched, one hand reaching across to push the head off his neck
      const jerk = Math.sin(t * 24) * 0.07 + Math.sin(t * 9) * 0.05;
      R.a = -0.55 + jerk * 2.4;
      R.b = -1.35 + jerk * 2;
      R.z = 0.7;
      L.a = -1.5 + jerk;
      L.b = -1.75 + jerk;
      L.z = -0.35;
      L.r = 0.6;
      lean = -0.16 + jerk * 0.5;
      twist = -0.12 + jerk * 0.6;
      hx = -0.3;
      hz = 0.46 + jerk * 0.5;
      hy = -0.2;
      lt = -0.32;
      rt = -0.12 + jerk;
      lk = rk = 0.45;
      low = 0.06;
    } else {
      // the strength leaves him and he sinks to his knees
      L.a = 0.12;
      R.a = -0.1;
      L.b = R.b = -0.18;
      L.z = R.z = 0.12;
      lt = -0.35;
      rt = -0.2;
      lk = 1.85;
      rk = 1.75;
      low = 0.4;
      lean = 0.2;
      hx = 0.42;
      hz = 0.5;
      hy = -0.25;
    }
    this.low += (low - this.low) * ease(dt, m === "limp" ? 3.4 : 9);
    const set = (o: THREE.Object3D, x: number, y = 0, z = 0) => {
      o.rotation.x += (x - o.rotation.x) * k;
      o.rotation.y += (y - o.rotation.y) * k;
      o.rotation.z += (z - o.rotation.z) * k;
    };
    set(B.armL, L.a, 0, -L.z);
    set(B.armR, R.a, 0, R.z);
    set(B.foreL, L.b, L.r * 0.4);
    set(B.foreR, R.b, -R.r * 0.4);
    set(B.handL, L.w, L.r * 0.6);
    set(B.handR, R.w, -R.r * 0.6);
    set(B.thighL, lt * (1 - s) - 1.46 * s, 0, -0.14 * s);
    set(B.thighR, rt * (1 - s) - 1.46 * s, 0, 0.14 * s);
    set(B.shinL, lk * (1 - s) + 1.5 * s);
    set(B.shinR, rk * (1 - s) + 1.5 * s);
    set(B.footL, (seated ? 0 : -(lt + lk) * 0.5));
    set(B.footR, (seated ? 0 : -(rt + rk) * 0.5));
    set(B.body, lean, twist);
    set(B.head, hx - lean * 0.45, hy - twist * 0.7, hz);
    B.body.scale.setScalar(1 + Math.sin(t * 2.2) * 0.006);
    B.hips.position.y = 0.535 * s + 0.92 * (1 - s) + hop - this.low;
    B.hips.position.z = -0.03 * s;

    // eyes follow what he is doing; the lids blink and open wide with fear
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.6 + Math.random() * 3;
    const wide = m === "scared" || m === "caught" || m === "bitten" ? 1 : f * 0.35;
    this.brow += (wide - this.brow) * k;
    const lid = m === "limp" ? 0.95 : this.blink < 0 && m !== "bitten" ? 0.75 : -0.16 - this.brow * 0.4 + (m === "type" ? 0.07 : 0);
    const ey = look ? -0.35 : Math.sin(t * 0.9) * 0.1;
    const ex = m === "type" || m === "scan" ? 0.22 : 0;
    for (const x of this.eyes) x.rotation.set(ex, ey, 0);
    for (const x of this.lids) x.rotation.x += (lid - x.rotation.x) * Math.min(1, dt * 28);
  }
}

export type Kind = "walker" | "brute" | "yeti" | "golem" | "king";
const LAVA = `
  vec3 q = vRest * 11.; float cr = abs(sin(q.x + sin(q.y * 1.7) * 1.3) + sin(q.y * .9 + sin(q.z * 2.1) * 1.4) * .8);
  outgoingLight = outgoingLight * .55 + vec3(2.6, .55, .08) * smoothstep(.2, .0, cr);`;
/** Cloth and skin tints, so a crowd does not look like copies. */
const TINTS: Look[] = [{}, { cloth: 0x9fb0d8, skin: 0xd8e6d0 }, { cloth: 0xd8b0a0, skin: 0xf2e2d2 }, { cloth: 0x8fa58c, skin: 0xc4d8c0 }, { cloth: 0xc8c8d8, skin: 0xe0d0d8 }];

export class Zombie {
  root = new THREE.Group();
  /** Extra distance it was thrown back by the last hit. */
  push = 0;
  /** 1 = lying on its back */
  down = 0;
  private fallen = 0;
  /** 0 to 1: holds on to someone and bites */
  grab = 0;
  /** 0 to 1: kneels down while it holds on */
  crouch = 0;
  /** seconds into a swing of the claws; below 0 = no swing */
  private swing = -1;
  private g = 0;
  private c = 0;
  private rig: Rig;
  private phase: number;
  private speed: number;
  private big: number;

  constructor(model: Model, public kind: Kind, seed: number, shadow: boolean) {
    const look: Look =
      kind === "golem" ? { cloth: 0x4a3a38, skin: 0x5a4844, eyes: 0xffc02e, extra: LAVA } : kind === "king" ? { cloth: 0x9a4a66, skin: 0xb8d8b0, bright: 1.2, eyes: 0xff2a1a, extra: FED } : kind === "yeti" ? {} : { ...TINTS[seed % TINTS.length], extra: FED };
    this.rig = new Rig(model, skinSet(look), shadow);
    this.root.add(this.rig.root);
    this.phase = (seed * 2.4) % 6.28;
    this.speed = 0.85 + ((seed * 37) % 10) * 0.035;
    this.big = kind === "walker" ? 1.0 + (seed % 4) * 0.03 : kind === "brute" ? 1.14 : kind === "king" ? 1.55 : 1.42;
    this.root.scale.setScalar(this.big);
    if (kind === "king") this.crown();
    // eyes that can be seen from the far end of the hall
    const eyes = halo(kind === "yeti" ? 0x7fd8ff : kind === "king" ? 0xff3020 : 0xff8a1e, 0.2, 0.36);
    eyes.position.set(0, 0.165, 0.15);
    this.rig.bone.head.add(eyes);
  }
  /** Swings its claws once. */
  swipe() {
    this.swing = 0;
    this.stand();
  }
  stand() {
    this.push = this.fallen = 0;
  }
  release() {
    this.grab = this.crouch = this.g = this.c = 0;
    this.swing = -1;
    this.root.position.y = 0;
  }
  /** Where its teeth are, in the world. */
  mouth(out: THREE.Vector3) {
    return this.rig.bone.head.localToWorld(out.set(0, 0.07, 0.125));
  }
  private crown() {
    const gold = rimLight(new THREE.MeshStandardMaterial({ color: 0xd9a02e, metalness: 0.85, roughness: 0.28, emissive: 0x4a2c00 }), 0.8);
    const c = new THREE.Group();
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.118, 0.045, 28, 1, true), gold);
    gold.side = THREE.DoubleSide;
    c.add(band);
    const ruby = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff1c38).multiplyScalar(1.8), toneMapped: false });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.1, 4), gold);
      p.position.set(Math.sin(a) * 0.112, 0.065, Math.cos(a) * 0.112);
      c.add(p);
      if (i % 3 === 0) {
        const j = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), ruby);
        j.position.set(Math.sin(a) * 0.12, 0, Math.cos(a) * 0.12);
        c.add(j);
      }
    }
    c.position.set(0, 0.275, -0.015);
    c.rotation.x = -0.12;
    this.rig.bone.head.add(c);
    const cape = new THREE.PlaneGeometry(0.62, 1.25, 10, 12);
    const p = cape.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 26) * 0.018 * (0.6 - p.getY(i)) - Math.pow(0.62 - p.getY(i), 2) * 0.12), p.setX(i, p.getX(i) * (0.8 + (0.62 - p.getY(i)) * 0.35));
    cape.computeVertexNormals();
    const cl = new THREE.Mesh(cape, rimLight(new THREE.MeshStandardMaterial({ color: 0x7a0f22, roughness: 0.8, side: THREE.DoubleSide }), 0.7));
    cl.position.set(0, -0.2, -0.17);
    cl.castShadow = true;
    this.rig.bone.body.add(cl);
  }

  /** Thrown backwards; hard hits knock it over. */
  hit(power: number) {
    this.push = Math.min(7, this.push + power * (this.kind === "walker" ? 1.6 : 0.75));
    this.fallen = this.kind === "walker" ? (power > 0.8 ? 1.7 : 0.7) : 0.45;
  }

  /** walk: 0 stands swaying, 1 shuffles, 2 lunges */
  update(t: number, dt: number, walk: number) {
    const B = this.rig.bone;
    this.fallen = Math.max(0, this.fallen - dt);
    const lying = this.fallen > 0.5 && this.kind === "walker" ? 1 : 0;
    this.down += (lying - this.down) * ease(dt, lying ? 8 : 3.2);
    if (this.fallen <= 0) this.push = Math.max(0, this.push - dt * 1.5);
    const st = Math.min(1, this.fallen * 2);
    const w = st > 0 ? 0 : walk;
    const lunge = Math.max(0, w - 1);
    const p = t * 3.4 * this.speed * (1 + lunge * 1.6) + this.phase;
    const amp = 0.1 + Math.min(1, w) * 0.4;
    const heavy = this.kind !== "walker";
    const d = this.down;
    B.thighL.rotation.x = Math.sin(p) * amp - 0.1 - d * 0.5;
    B.thighR.rotation.x = -Math.sin(p) * amp * (heavy ? 1 : 0.6) - 0.1 - d * 0.2;
    B.thighL.rotation.z = heavy ? -0.09 : -0.02;
    B.thighR.rotation.z = heavy ? 0.09 : 0.06;
    B.shinL.rotation.x = Math.max(0, Math.cos(p)) * amp * 1.4 + 0.18 + d * 0.7;
    B.shinR.rotation.x = Math.max(0, -Math.cos(p)) * amp * (heavy ? 1.4 : 0.5) + 0.2;
    B.footL.rotation.x = -B.thighL.rotation.x - B.shinL.rotation.x;
    B.footR.rotation.x = -B.thighR.rotation.x - B.shinR.rotation.x;
    B.body.rotation.set(0.24 - st * 0.55 + lunge * 0.18, Math.sin(p) * 0.16, Math.sin(p + 0.6) * 0.1);
    B.head.rotation.set(-0.16 + Math.sin(t * 1.3 + this.phase) * 0.12 - st * 0.35, Math.sin(t * 0.7 + this.phase) * 0.18, 0.16 * Math.sin(this.phase * 3) + Math.sin(p * 0.5) * 0.14);
    const raise = heavy ? -0.45 - lunge * 1.4 : -1.28;
    B.armL.rotation.set(raise + Math.sin(p) * (heavy ? 0.35 : 0.16) + st * 1.3, 0, heavy ? -0.42 : -0.1);
    B.armR.rotation.set(raise * (heavy ? 1 : 0.84) - Math.sin(p) * (heavy ? 0.35 : 0.2) + st * 1.1, 0, heavy ? 0.42 : 0.12);
    B.foreL.rotation.x = -0.4 + Math.sin(t * 2 + this.phase) * 0.14;
    B.foreR.rotation.x = heavy ? -0.5 : -0.72;
    B.handL.rotation.set(0.35, 1.1, 0);
    B.handR.rotation.set(0.45, -1.1, 0);
    B.hips.position.y = 0.905 + Math.abs(Math.cos(p)) * 0.035 * Math.min(1, w + 0.2);
    // a sudden twitch of the head and shoulders now and then
    const tw = Math.max(0, Math.sin(t * 1.7 + this.phase * 5) - 0.93) * 14;
    B.head.rotation.z += Math.sin(t * 46) * 0.16 * tw;
    B.body.rotation.y += Math.sin(t * 39) * 0.06 * tw;
    if (this.swing >= 0) {
      this.swing += dt;
      const u = this.swing;
      // up and back, then down across the body
      const up = THREE.MathUtils.smoothstep(u, 0, 0.26), cut = THREE.MathUtils.smoothstep(u, 0.26, 0.4), end = 1 - THREE.MathUtils.smoothstep(u, 0.55, 0.9);
      const k = up * end;
      const to = (o: THREE.Object3D, x: number, y: number, z: number) => o.rotation.set(lerp(o.rotation.x, x, k), lerp(o.rotation.y, y, k), lerp(o.rotation.z, z, k));
      to(B.armR, lerp(-2.75, -0.75, cut), 0, lerp(0.75, -0.55, cut));
      to(B.foreR, lerp(-0.9, -0.25, cut), 0, 0);
      to(B.body, lerp(0.05, 0.5, cut), lerp(-0.55, 0.6, cut), 0);
      to(B.head, -0.25, lerp(0.4, -0.4, cut), 0);
      if (u > 0.9) this.swing = -1;
    }
    this.g += (this.grab - this.g) * ease(dt, 9);
    this.c += (this.crouch - this.c) * ease(dt, 3.4);
    if (this.g > 0.01) {
      const k = this.g, c = this.c;
      const chew = Math.sin(t * 15) * 0.07 + Math.sin(t * 6.1) * 0.06;
      const to = (o: THREE.Object3D, x: number, y = 0, z = 0) => o.rotation.set(lerp(o.rotation.x, x, k), lerp(o.rotation.y, y, k), lerp(o.rotation.z, z, k));
      to(B.body, 0.42, 0.1, chew * 0.3);
      to(B.head, 0.12 + chew, -0.3 + chew * 0.8, -0.36 + chew * 0.5);
      // one arm holds his back, the other hand grips his shoulder
      to(B.armL, -0.25, 0, -0.1);
      to(B.foreL, -0.6);
      to(B.armR, -0.95, 0, 0.12);
      to(B.foreR, -1.5, -0.5);
      to(B.thighL, -0.35 - c * 1.05);
      to(B.thighR, 0.2 - c * 0.5);
      to(B.shinL, 0.35 + c * 1.3);
      to(B.shinR, 0.3 + c * 1.6);
      B.hips.position.y -= k * (0.02 + c * 0.42);
    }
    this.rig.root.rotation.x = -d * 1.45;
    this.rig.root.position.y = Math.sin(Math.min(1, d) * Math.PI) * 0.25 + d * 0.12;
  }
}
