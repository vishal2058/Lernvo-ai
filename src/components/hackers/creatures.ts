import * as THREE from "three";
import { clamp, lerp, mat, rand, smoothstep, surface } from "./kit";
import { Rig, rimLight, skinSet, type Model } from "./model";

/** Something huge that lives in one place: it watches, lunges when time runs out and recoils when hit. */
export interface Monster {
  root: THREE.Object3D;
  /** where shots should land */
  aim: THREE.Vector3;
  hit(power: number): void;
  update(t: number, dt: number, threat: number): void;
}

/** A long body that follows moving points: used for the anaconda, sea serpent, tentacles and sand worm. */
class Tube {
  mesh: THREE.Mesh;
  end = new THREE.Vector3();
  dir = new THREE.Vector3(0, 0, 1);
  private pos: THREE.BufferAttribute;
  private nor: THREE.BufferAttribute;
  private curve = new THREE.CatmullRomCurve3([], false, "centripetal");
  constructor(private rings: number, private sides: number, private radius: (u: number) => number, material: THREE.Material, paint: (u: number, a: number, c: THREE.Color) => void, repeat = 14) {
    const g = new THREE.BufferGeometry();
    const n = rings * (sides + 1);
    this.pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    this.nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new Float32Array(n * 2), col = new Float32Array(n * 3), idx: number[] = [];
    const c = new THREE.Color();
    for (let i = 0; i < rings; i++)
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        uv.set([(j / sides) * 2, (i / rings) * repeat], k * 2);
        paint(i / (rings - 1), (j / sides) * Math.PI * 2, c);
        col.set([c.r, c.g, c.b], k * 3);
        if (i < rings - 1 && j < sides) idx.push(k, k + sides + 1, k + 1, k + 1, k + sides + 1, k + sides + 2);
      }
    g.setAttribute("position", this.pos);
    g.setAttribute("normal", this.nor);
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
  }
  bend(points: THREE.Vector3[]) {
    this.curve.points = points;
    this.curve.updateArcLengths();
    const { rings, sides } = this;
    const p = new THREE.Vector3(), q = new THREE.Vector3(), tan = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0.02), n = new THREE.Vector3();
    this.curve.getPoint(0, p);
    for (let i = 0; i < rings; i++) {
      const u = i / (rings - 1);
      this.curve.getPoint(u, p);
      this.curve.getPoint(Math.min(1, u + 0.004), q);
      if (u < 1) tan.subVectors(q, p).normalize();
      side.crossVectors(tan, up).normalize();
      up.crossVectors(side, tan).normalize();
      const r = this.radius(u);
      for (let j = 0; j <= sides; j++) {
        const a = (j / sides) * Math.PI * 2;
        n.copy(side).multiplyScalar(Math.cos(a)).addScaledVector(up, Math.sin(a));
        const k = i * (sides + 1) + j;
        this.pos.setXYZ(k, p.x + n.x * r, p.y + n.y * r, p.z + n.z * r);
        this.nor.setXYZ(k, n.x, n.y, n.z);
      }
    }
    this.pos.needsUpdate = this.nor.needsUpdate = true;
    this.end.copy(p);
    this.dir.copy(tan);
  }
}
const hide = (color = 0xffffff, rough = 0.38, wrap?: THREE.Texture) => {
  const map = wrap ?? surface("scales");
  return rimLight(new THREE.MeshStandardMaterial({ vertexColors: true, color, map, bumpMap: map, bumpScale: 2, roughness: rough, metalness: 0.1 }), 0.45);
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export type SerpentKind = "anaconda" | "sea" | "train";
/** Giant snake. The anaconda hangs from a tree; the sea serpent rises over the rail. */
export class Serpent implements Monster {
  root = new THREE.Group();
  aim = new THREE.Vector3();
  private tube: Tube;
  private head: Rig;
  private pain = 0;
  private strike = 0;
  private tongue: THREE.Mesh;
  constructor(model: Model, private kind: SerpentKind) {
    const sea = kind === "sea";
    const thick = sea ? 0.33 : 0.21;
    const a = new THREE.Color(sea ? 0x1f7f8c : 0x5d7a28), b = new THREE.Color(sea ? 0x0c2f48 : 0x1a2110), belly = new THREE.Color(sea ? 0x9fd8c8 : 0xd9c987);
    this.tube = new Tube(110, 16, (u) => thick * (0.25 + 0.75 * smoothstep(u, 0, 0.3)) * (1 - 0.3 * smoothstep(u, 0.84, 0.97)), hide(), (u, ang, c) => {
      const blot = Math.sin(u * 95) * 0.6 + Math.cos(ang * 2) * 0.55 + Math.sin(u * 41 + ang) * 0.3;
      c.copy(a).lerp(b, smoothstep(blot, 0.0, 0.35)).lerp(belly, smoothstep(-Math.sin(ang), 0.72, 1) * 0.7);
    }, 34);
    this.root.add(this.tube.mesh);
    this.head = new Rig(model, skinSet(sea ? { eyes: 0x5cffe0 } : { eyes: 0xffc81f }), true);
    if (sea) (this.head.mats[1] as THREE.MeshStandardMaterial).color.setRGB(0.55, 1.7, 5.5);
    this.head.root.scale.setScalar(sea ? 1.45 : 1.02);
    this.root.add(this.head.root);
    const fork = new THREE.Shape([new THREE.Vector2(-0.012, 0), new THREE.Vector2(0.012, 0), new THREE.Vector2(0.012, 0.2), new THREE.Vector2(0.05, 0.32), new THREE.Vector2(0, 0.23), new THREE.Vector2(-0.05, 0.32), new THREE.Vector2(-0.012, 0.2)]);
    this.tongue = new THREE.Mesh(new THREE.ShapeGeometry(fork).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xc2203a, side: THREE.DoubleSide }));
    this.tongue.position.set(0, -0.02, 0.3);
    this.head.root.add(this.tongue);
    if (sea) {
      const fin = new THREE.MeshStandardMaterial({ color: 0x2fb7a8, emissive: 0x0b4a4a, side: THREE.DoubleSide, roughness: 0.5 });
      for (let i = 0; i < 7; i++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.5 - Math.abs(i - 3) * 0.07, 3), fin);
        f.scale.z = 0.2;
        const g = ((i - 3) / 3) * 1.25;
        f.position.set(Math.sin(g) * 0.3, 0.12 + Math.cos(g) * 0.16, -0.18);
        f.rotation.set(-0.7, 0, -g);
        this.head.root.add(f);
      }
    }
  }
  hit(power: number) {
    this.pain = Math.min(1, this.pain + power);
  }
  update(t: number, dt: number, threat: number) {
    this.pain = Math.max(0, this.pain - dt * 0.55);
    const wantStrike = threat > 0.55 && Math.sin(t * 1.05) > 0.86 ? 1 : 0;
    this.strike += (wantStrike - this.strike) * (1 - Math.exp(-dt * (wantStrike ? 9 : 3)));
    const near = smoothstep(threat, 0.1, 0.95) * (1 - this.pain);
    const sw = Math.sin(t * 0.8) * 0.22, sy = Math.sin(t * 1.15) * 0.1;
    const s = this.strike;
    const pts: THREE.Vector3[] = [];
    if (this.kind === "sea") {
      const x = 2.2 - near * 0.3;
      pts.push(V(5.2, -1.6, 1), V(5.7 + sw, 0.1, -1), V(5.5, 1.5 + sy, -2.6), V(5.1, 0.3, -4.0), V(4.6, -0.6, -4.6), V(4.3, 0.6, -4.3), V(3.7 + sw, 2.0 + sy, -4.1), V(2.75 + sw, 2.95 + sy, -3.5 + this.pain * -0.8), V(x + sw, 2.95 - near * 0.3 + sy + this.pain * 0.4, -2.7 + near * 0.2), V(x - 0.65 - s * 0.6 + sw * 1.2, 2.5 - near * 0.35 - s * 0.35 + sy + this.pain * 0.5, -2.0 + s * 0.5));
    } else {
      // wrapped round the tree, neck reaching out over the desk
      for (let i = 0; i <= 13; i++) {
        const a = i * 0.98 + 1.2 + Math.sin(t * 0.25) * 0.1;
        const r = 0.68 - i * 0.004;
        pts.push(V(2.0 + Math.cos(a) * r, 0.18 + i * 0.17, -2.75 + Math.sin(a) * r));
      }
      pts.push(V(1.75, 2.62 + sy * 0.5, -2.1), V(1.62 + sw * 0.5, 2.72 + sy, -1.65 - this.pain * 0.3), V(1.42 - near * 0.12 + sw * 0.7, 2.46 + sy + this.pain * 0.35, -1.25), V(1.25 - near * 0.12 - s * 0.3 + sw, 2.1 - near * 0.1 - s * 0.2 + sy * 1.5 + this.pain * 0.45, -0.95 + s * 0.4));
    }
    this.tube.bend(pts);
    const h = this.head.root;
    h.position.copy(this.tube.end);
    const face = V(0.35, 1.25, 0.35).sub(this.tube.end).normalize().lerp(this.tube.dir, 0.3).add(V(Math.sin(t * 1.7) * 0.12, 0, 0));
    h.lookAt(this.root.localToWorld(h.position.clone().add(face)));
    h.rotateZ(Math.sin(t * 0.7) * 0.12);
    h.translateZ(0.12 * h.scale.x);
    this.head.bone.jaw.rotation.x = 0.16 + Math.max(s * 0.85, this.pain * 0.8, near * 0.28 + Math.max(0, Math.sin(t * 0.6)) * 0.14);
    this.head.bone.top.rotation.x = -this.head.bone.jaw.rotation.x * 0.3;
    const lick = Math.max(0, Math.sin(t * 2.2)) * (0.6 + 0.4 * Math.sin(t * 40));
    this.tongue.scale.set(1, 1, Math.max(0.01, lick * 1.2));
    this.aim.copy(this.tube.end);
  }
}

/** Two sucker arms that climb over the ship's rail. */
export class Tentacles {
  root = new THREE.Group();
  private arms: { tube: Tube; x: number; z: number; f: number }[] = [];
  constructor(n: number) {
    const dark = new THREE.Color(0x6b1f3f), pale = new THREE.Color(0xe8a99a), c2 = new THREE.Color(0x2b1030);
    for (let i = 0; i < n; i++) {
      const tube = new Tube(56, 12, (u) => 0.3 * Math.pow(1 - u, 0.75) + 0.015, hide(0xffffff, 0.25), (u, a, c) => {
        const inner = smoothstep(-Math.sin(a), 0.2, 0.7);
        c.copy(c2).lerp(dark, 0.5 + 0.5 * Math.sin(u * 30 + a * 3)).lerp(pale, inner * (0.55 + 0.45 * Math.sin(u * 160)));
      }, 9);
      this.root.add(tube.mesh);
      this.arms.push({ tube, x: i % 2 ? 4.0 : -4.4, z: -3.4 - i * 2.1, f: i * 2.1 });
    }
  }
  update(t: number, threat: number) {
    for (const { tube, x, z, f } of this.arms) {
      const s = Math.sign(x), a = Math.sin(t * 0.9 + f), b = Math.sin(t * 1.4 + f);
      tube.bend([V(x + s * 1.2, -1.6, z), V(x + s * 0.4, 0.9, z + 0.1), V(x + a * 0.2, 2.5 + threat * 0.5, z + 0.2), V(x - s * (0.7 + threat * 0.4) + a * 0.3, 3.2 + b * 0.2, z + 0.4), V(x - s * 1.3 + a * 0.4, 2.8 + b * 0.4, z + 0.5), V(x - s * (1.0 + a * 0.4), 2.2 + b * 0.4, z + 0.55)]);
    }
  }
}

/** Sand worm: bursts out of the dune with a round mouth full of teeth. */
export class Worm implements Monster {
  root = new THREE.Group();
  aim = new THREE.Vector3();
  private tube: Tube;
  private mouth = new THREE.Group();
  private pain = 0;
  constructor() {
    const a = new THREE.Color(0xb07a48), b = new THREE.Color(0x4d2c18);
    const rock = surface("rock");
    this.tube = new Tube(80, 18, (u) => (0.62 - 0.12 * u) * (1 + 0.075 * Math.abs(Math.sin(u * 60))) * (1 + 0.12 * smoothstep(u, 0.9, 1)), hide(0xffffff, 0.8, rock), (u, an, c) => {
      c.copy(a).lerp(b, 0.25 + 0.5 * Math.pow(1 - Math.abs(Math.sin(u * 60)), 2) + Math.sin(an * 5) * 0.05);
    }, 8);
    this.root.add(this.tube.mesh, this.mouth);
    const flesh = rimLight(new THREE.MeshStandardMaterial({ color: 0x8a2f2a, roughness: 0.35, side: THREE.DoubleSide }), 0.6);
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x3a0c0e, roughness: 0.4, side: THREE.DoubleSide }));
    throat.position.z = 0.04;
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.11, 12, 32), flesh);
    this.mouth.add(throat, lip);
    const tooth = new THREE.ConeGeometry(0.045, 0.3, 6).rotateX(Math.PI / 2).translate(0, 0, 0.12);
    const bone = new THREE.MeshStandardMaterial({ color: 0xf1e2bd, roughness: 0.35 });
    for (let r = 0; r < 3; r++)
      for (let i = 0; i < 16 - r * 2; i++) {
        const an = (i / (16 - r * 2)) * Math.PI * 2 + r * 0.2;
        const m = new THREE.Mesh(tooth, bone);
        const q = 0.49 - r * 0.1;
        m.position.set(Math.cos(an) * q, Math.sin(an) * q, 0.04 - r * 0.12);
        m.rotation.set(Math.sin(an) * 0.55, -Math.cos(an) * 0.55, 0);
        m.scale.setScalar(1 - r * 0.15);
        this.mouth.add(m);
      }
  }
  hit(power: number) {
    this.pain = Math.min(1, this.pain + power);
  }
  update(t: number, dt: number, threat: number) {
    this.pain = Math.max(0, this.pain - dt * 0.5);
    const n = smoothstep(threat, 0.1, 0.95) * (1 - this.pain), s = Math.sin(t * 0.9) * 0.25, y = Math.sin(t * 1.3) * 0.12;
    this.tube.bend([V(2.2, -1.6, -4.6), V(2.15, 0, -4.6), V(2.45 + s * 0.4, 1.5, -4.9), V(2.3 + s, 2.8 + y, -4.6), V(1.8 + s, 3.1 + y + this.pain * 0.4, -3.8), V(1.4 + s - n * 0.15, 2.6 + y - n * 0.25 + this.pain * 0.5, -3.0 + n * 0.3)]);
    this.mouth.position.copy(this.tube.end);
    this.mouth.lookAt(this.root.localToWorld(V(0.3, 1.1, 0.4).lerp(this.tube.end.clone().add(this.tube.dir), 0.35)));
    const o = 1 + Math.sin(t * 2.4) * 0.07 + this.pain * 0.18;
    this.mouth.scale.set(o, o, 1);
    this.aim.copy(this.tube.end);
  }
}

/** Security robots of the laboratory. */
export class Drones implements Monster {
  root = new THREE.Group();
  aim = new THREE.Vector3();
  private bots: { g: THREE.Group; ring: THREE.Mesh; eye: THREE.Mesh; f: number }[] = [];
  private pain = 0;
  constructor(n: number) {
    const shell = rimLight(new THREE.MeshStandardMaterial({ color: 0xc8d2de, metalness: 0.6, roughness: 0.28 }), 1);
    const dark = mat(0x1a1f2c, undefined, { metalness: 0.7, roughness: 0.35 });
    const red = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff2a2a).multiplyScalar(2), toneMapped: false });
    for (let i = 0; i < n; i++) {
      const g = new THREE.Group();
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 14, 0, Math.PI * 2, 0, Math.PI * 0.42), shell);
      const low = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 14, 0, Math.PI * 2, Math.PI * 0.6, Math.PI * 0.4), shell);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.235, 24, 18), dark);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 18, 14), red);
      eye.position.z = 0.2;
      const lens = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 26), shell);
      lens.position.z = 0.215;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.018, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x35d8ff).multiplyScalar(1.6), toneMapped: false }));
      g.add(top, low, core, eye, lens, ring);
      for (const s of [-1, 1]) {
        const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.2, 4, 8), dark);
        arm.position.set(s * 0.2, -0.27, 0.05);
        arm.rotation.z = s * 0.5;
        g.add(arm);
      }
      top.castShadow = true;
      this.root.add(g);
      this.bots.push({ g, ring, eye, f: i * 2.1 + rand() });
    }
  }
  hit(power: number) {
    this.pain = Math.min(1.2, this.pain + power);
  }
  update(t: number, dt: number, threat: number) {
    this.pain = Math.max(0, this.pain - dt * 0.6);
    this.bots.forEach(({ g, ring, eye, f }, i) => {
      const n = clamp(threat, 0, 1);
      g.position.set([1.35, -1.2, 0.35][i % 3] + Math.sin(t * 0.7 + f) * 0.3, [2.15, 2.45, 2.85][i % 3] + Math.sin(t * 1.6 + f) * 0.14 + this.pain * 0.5, lerp(-7 - i, [-1.9, -2.8, -3.6][i % 3], n) - this.pain * 2.4);
      g.lookAt(0.3, 1.15, 0.3);
      g.rotateZ(Math.sin(t * 9 + f) * this.pain * 0.8);
      ring.rotation.set(Math.PI / 2 + Math.sin(t * 2 + f) * 0.35, t * 2, 0);
      eye.scale.setScalar(1 + Math.sin(t * 7 + f) * 0.12);
    });
    this.aim.copy(this.bots[0].g.position);
  }
}
