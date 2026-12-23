import * as THREE from "three";
import { Drones, Serpent, Tentacles, Worm, type Monster } from "./creatures";
import { between, flicker, glowMat, halo, Kit, lerp, mat, rand, reseed, smoothstep, text, Weather, type V3 } from "./kit";
import type { ModelName, Model } from "./model";
import type { Kind } from "./characters";

export const DOOR_Z = -0.75;
/** The ten places, in the order the levels visit them. */
export const PLACES = [
  { name: "Stone Prison", danger: "Zombie guards", way: "the prison gate" },
  { name: "Lost Jungle", danger: "Giant anaconda", way: "the temple gate" },
  { name: "Storm Ship", danger: "Sea serpent", way: "the ship's hatch" },
  { name: "Night Train", danger: "Zombie passengers", way: "the train door, then jump" },
  { name: "Desert Tomb", danger: "Sand worm", way: "the tomb door" },
  { name: "Frozen Peak", danger: "Yeti", way: "the ice bunker" },
  { name: "Neon Rooftop", danger: "City horde", way: "the roof gate, then jump" },
  { name: "Lava Cave", danger: "Fire golem", way: "the fire gate" },
  { name: "Secret Lab", danger: "Security drones", way: "the blast door" },
  { name: "Zombie Castle", danger: "Boss: the Zombie King", way: "the king's gate" },
] as const;
export const placeOf = (level: number) => (level - 1) % 10;
export const isBoss = (level: number) => level % 10 === 0;
export const NEEDS: ModelName[][] = [[], ["snake"], ["snake"], [], [], ["yeti"], [], [], [], []];

type Lamp = { c: number; i: number; p: V3; d?: number; f?: number };
export type World = {
  kit: Kit;
  sky: [number, number];
  fog: [number, number];
  hemi: [number, number, number];
  key: { c: number; i: number; p: V3 };
  a: Lamp;
  b: Lamp;
  rim: [number, number];
  exit: Exit;
  jump?: boolean;
  /** how much the whole place rocks */
  sway?: number;
  monster?: Monster;
  boss?: Kind;
  back?: number;
  update(t: number, dt: number, threat: number): void;
};

// ------------------------------------------------------------ the way out
type ExitStyle = { slab: THREE.Material; frame: THREE.Material; glow: number; move: "up" | "slide" | "split"; round?: boolean };
export class Exit {
  door = new THREE.Group();
  private halves: THREE.Object3D[] = [];
  private lamps: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private bolts: THREE.Mesh[] = [];
  portal: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  beam: THREE.Sprite;
  color: THREE.Color;
  /** false when the real outside can be seen through the gap */
  private lit: boolean;
  private on: THREE.Color;
  private off = new THREE.Color(0xff3322).multiplyScalar(1.5);
  constructor(k: Kit, level: number, private st: ExitStyle, portal: number | null = 0xd4f7ff) {
    this.lit = portal !== null;
    this.color = new THREE.Color(st.glow);
    this.on = new THREE.Color(st.glow).multiplyScalar(1.8);
    const parts = st.move === "split" ? [-1, 1] : [0];
    const steel = mat(0xb4bccc, undefined, { metalness: 0.85, roughness: 0.28 });
    for (const s of parts) {
      const w = s ? 0.96 : 1.92;
      const h = new THREE.Group();
      h.position.z = s * 0.48;
      k.box(0.18, 2.9, w, st.slab, [0, 1.45, 0], undefined, h);
      for (const y of [0.32, 2.62]) k.box(0.25, 0.2, w, st.frame, [0, y, 0], undefined, h);
      if (!s) for (const z of [-0.86, 0.86]) k.box(0.25, 2.9, 0.16, st.frame, [0, 1.45, z], undefined, h);
      this.door.add(h);
      this.halves.push(h);
    }
    // glowing lock with the level number
    const hex = `#${this.color.getHexString()}`;
    const sign = text(512, 256, (g) => {
      g.fillStyle = "#03101c";
      g.fillRect(0, 0, 512, 256);
      g.strokeStyle = g.fillStyle = hex;
      g.shadowColor = hex;
      g.shadowBlur = 16;
      g.lineWidth = 9;
      g.strokeRect(12, 12, 488, 232);
      g.textAlign = "center";
      g.font = "800 42px monospace";
      g.fillText("LEVEL", 330, 88);
      g.font = "800 104px monospace";
      g.fillText(String(level).padStart(3, "0"), 330, 190);
      g.lineWidth = 11;
      g.strokeRect(62, 118, 84, 74);
      g.beginPath();
      g.arc(104, 116, 28, Math.PI, 0);
      g.stroke();
    });
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 0.68), new THREE.MeshBasicMaterial({ map: sign, toneMapped: false, color: new THREE.Color(1.35, 1.35, 1.35) }));
    plate.rotation.y = Math.PI / 2;
    const host = this.halves[0];
    plate.position.set(0.13, 1.42, st.move === "split" ? 0.48 : 0);
    host.add(plate);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 1.48), st.frame);
    back.position.copy(plate.position).x = 0.085;
    host.add(back);
    for (let i = 0; i < 4; i++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.078, 18, 14), new THREE.MeshBasicMaterial({ color: this.off, toneMapped: false }));
      lamp.position.set(0.15, 2.15, -0.54 + i * 0.36 + plate.position.z);
      host.add(lamp);
      this.lamps.push(lamp);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 12), steel);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(0.15, i % 2 ? 0.86 : 0.56, (i < 2 ? -0.62 : 0.62) + plate.position.z);
      host.add(bolt);
      this.bolts.push(bolt);
    }
    k.add(this.door, [-3.52, 0, DOOR_Z]);
    for (const [y, z, h, d] of [[1.5, DOOR_Z - 1.14, 3.1, 0.38], [1.5, DOOR_Z + 1.14, 3.1, 0.38], [3.14, DOOR_Z, 0.4, 2.7]]) k.box(0.55, h, d, st.frame, [-3.42, y, z]);
    // strips of light round the frame
    const strip = new THREE.MeshBasicMaterial({ color: this.on, toneMapped: false });
    for (const [y, z, h, d] of [[1.45, DOOR_Z - 0.965, 2.9, 0.03], [1.45, DOOR_Z + 0.965, 2.9, 0.03], [2.93, DOOR_Z, 0.03, 1.95]]) k.mesh(new THREE.BoxGeometry(0.03, h, d), strip, [-3.13, y, z], undefined, undefined, false);
    this.portal = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 2.95), new THREE.MeshBasicMaterial({ color: portal ?? 0, toneMapped: false }));
    k.add(this.portal, [-4.05, 1.47, DOOR_Z], [0, Math.PI / 2, 0]);
    this.beam = halo(st.glow, 5.5, 0);
    k.add(this.beam, [-3.0, 1.5, DOOR_Z]);
    k.add(halo(st.glow, 3.4, 0.3), [-3.1, 1.5, DOOR_Z]);
  }
  update(t: number, solved: number, open: number) {
    const { move } = this.st;
    this.halves.forEach((h, i) => {
      if (move === "up") h.position.y = open * 2.85;
      else if (move === "slide") h.position.z = -open * 1.9;
      else h.position.z = (i ? 1 : -1) * (0.48 + open * 0.95);
    });
    this.bolts.forEach((o, i) => {
      const z = (i < 2 ? -0.62 : 0.62) * (i < solved ? 0.45 : 1) + (move === "split" ? 0.48 : 0);
      o.position.z += (z - o.position.z) * 0.14;
    });
    this.lamps.forEach((l, i) => {
      l.material.color.copy(i < solved ? this.on : this.off);
      l.scale.setScalar(i < solved ? 1.2 : 0.9 + Math.sin(t * 5 + i) * 0.12);
    });
    this.portal.visible = this.lit && open > 0.01;
    this.beam.material.opacity = open * 0.6;
  }
}

// ------------------------------------------------------------ shared scenery
const tone = (h: number, s: number, l: number, dl = 0.12) => new THREE.Color().setHSL(h + (rand() - 0.5) * 0.05, s, l + (rand() - 0.5) * dl);
const UNIT = new THREE.BoxGeometry(1, 1, 1);

/** Side walls made of uneven blocks, with a gap for the exit. */
function blockWalls(k: Kit, m: THREE.Material, color: () => THREE.Color, rows = 9, x = 3.75, bh = 0.6, len: [number, number] = [0.95, 1.5], sides = [-1, 1]) {
  const list: { p: V3; s: V3; r: V3; c: THREE.Color }[] = [];
  for (const side of sides)
    for (let row = 0; row < rows; row++) {
      let z = -23 + (row % 2) * -0.6;
      while (z < 5) {
        const l = between(...len);
        const mid = z + l / 2, y = row * bh + bh / 2;
        if (!(side < 0 && Math.abs(mid - DOOR_Z) < 0.67 + l / 2 && y < 2.95)) list.push({ p: [side * (x + rand() * 0.14), y, mid], s: [0.7, bh - 0.025, l - 0.035], r: [(rand() - 0.5) * 0.03, (rand() - 0.5) * 0.04, (rand() - 0.5) * 0.03], c: color() });
        z += l;
      }
    }
  return k.many(UNIT, m, list);
}
function tiles(k: Kit, m: THREE.Material, color: () => THREE.Color, w = 1.1, d = 1) {
  const list: { p: V3; s: V3; c: THREE.Color }[] = [];
  for (let x = -3; x <= 3; x++) for (let z = -22; z < 5; z++) list.push({ p: [x * w, -0.15 - rand() * 0.03, z * d + (x % 2 ? 0.5 : 0)], s: [w - 0.03, 0.3, d - 0.03], c: color() });
  return k.many(UNIT, m, list);
}
function arches(k: Kit, m: THREE.Material, color: () => THREE.Color, zs = [-3.6, -8.6, -13.6, -18.6]) {
  const list: { p: V3; s: V3; r?: V3; c: THREE.Color }[] = [];
  for (const z of zs) {
    for (let i = 0; i <= 14; i++) {
      const a = (i / 14) * Math.PI;
      list.push({ p: [Math.cos(a) * 3.35, 2.5 + Math.sin(a) * 2.1, z], s: [0.75, 0.62, 0.95], r: [0, 0, a], c: color() });
    }
    for (const s of [-1, 1]) for (let y = 0; y < 5; y++) list.push({ p: [s * 3.35, y * 0.52 + 0.26, z], s: [0.72, 0.5, 0.95], c: color() });
  }
  k.many(UNIT, m, list);
}
function chains(k: Kit, spots: [number, number, number, number][]) {
  const iron = mat(0x5c6070, undefined, { metalness: 0.8, roughness: 0.4 });
  const link = new THREE.TorusGeometry(0.06, 0.017, 6, 12);
  const list: { p: V3; r: V3; s: V3 }[] = [];
  for (const [x, y, z, n] of spots) for (let i = 0; i < n; i++) list.push({ p: [x, y - i * 0.095, z], r: [0, (i % 2) * 1.57, 0], s: [0.8, 1.15, 1] });
  k.many(link, iron, list);
}
function mist(k: Kit, color: number, opacity = 0.16, n = 9) {
  const out: THREE.Sprite[] = [];
  for (let i = 0; i < n; i++) {
    const s = halo(color, 1, opacity, false);
    s.scale.set(6.5, 2, 1);
    out.push(k.add(s, [(rand() - 0.5) * 6, 0.4, -3.2 - i * 1.7]));
  }
  return out;
}
/** A boulder: a ball pushed in and out. */
const boulders = new Map<number, THREE.BufferGeometry>();
function boulder(n: number) {
  if (!boulders.has(n)) {
    const g = new THREE.IcosahedronGeometry(1, 4);
    const p = g.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const d = 1 + 0.2 * Math.sin(v.x * 3.1 + n * 2) * Math.cos(v.y * 2.7 + n) + 0.12 * Math.sin(v.z * 6 + v.x * 5 + n) + 0.06 * Math.sin(v.y * 13 + v.z * 9);
      v.multiplyScalar(d);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    boulders.set(n, g);
  }
  return boulders.get(n)!.clone();
}
function rocks(k: Kit, m: THREE.Material, list: [number, number, number, number, number?][]) {
  list.forEach(([x, y, z, s, sy], i) => k.many(boulder(i % 3), m, [{ p: [x, y, z], s: [s, sy ?? s * 0.8, s], r: [0, rand() * 6, 0] }], !k.lite));
}
/** Frame columns when the exit stands in the open. */
function ruin(k: Kit, m: THREE.Material, color: () => THREE.Color, h = 6) {
  const list: { p: V3; s: V3; r: V3; c: THREE.Color }[] = [];
  for (let row = 0; row < h; row++)
    for (let i = 0; i < 8; i++) {
      const z = -4.3 + i * 0.95 + (row % 2) * 0.4;
      if (Math.abs(z - DOOR_Z) < 1.45 && row < 5) continue;
      if (rand() < (row / h) * 0.75 && row > 3) continue;
      list.push({ p: [-3.85 + (rand() - 0.5) * 0.12, row * 0.62 + 0.31, z], s: [0.8, 0.6, 0.93], r: [(rand() - 0.5) * 0.05, (rand() - 0.5) * 0.06, 0], c: color() });
    }
  k.many(UNIT, m, list, true);
}
function shafts(k: Kit, color: number, list: V3[], opacity = 0.1) {
  const g = text(64, 256, (c) => {
    const y = c.createLinearGradient(0, 0, 0, 256);
    y.addColorStop(0, "rgba(255,255,255,.9)");
    y.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = y;
    c.fillRect(0, 0, 64, 256);
    c.globalCompositeOperation = "destination-in";
    const x = c.createLinearGradient(0, 0, 64, 0);
    x.addColorStop(0, "rgba(0,0,0,0)");
    x.addColorStop(0.5, "#000");
    x.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = x;
    c.fillRect(0, 0, 64, 256);
  });
  const m = new THREE.MeshBasicMaterial({ map: g, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  for (const p of list) k.mesh(new THREE.PlaneGeometry(between(0.9, 2), 8), m, p, [0, 0.35, -0.35], undefined, false);
}
const water = (color: number, amp: number, rough = 0.18) => {
  const m = mat(color, "ground", { roughness: rough, metalness: 0.35, repeat: [14, 14], bump: 1.2 });
  const u = { t: { value: 0 } };
  m.onBeforeCompile = (s) => {
    s.uniforms.t = u.t;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float t; float wv(vec2 p){ return sin(p.x*.55+t*1.3)*.5+sin(p.y*.7-t*1.1+p.x*.3)*.4+sin(p.x*1.9+p.y*1.4+t*2.3)*.14; }")
      .replace("#include <beginnormal_vertex>", `vec3 objectNormal = normalize(vec3((wv(position.xz)-wv(position.xz+vec2(.1,0.)))*${amp.toFixed(2)}*10., 1., (wv(position.xz)-wv(position.xz+vec2(0.,.1)))*${amp.toFixed(2)}*10.));`)
      .replace("#include <begin_vertex>", `vec3 transformed = position; transformed.y += wv(position.xz)*${amp.toFixed(2)};`);
  };
  return { m, u };
};
const EMBER = 0xff8a3c;
type Build = (k: Kit, level: number, models: Partial<Record<ModelName, Model>>) => World;

// ------------------------------------------------------------ 1 prison
const prison: Build = (k, level) => {
  const stone = mat(0xffffff, "stone");
  const blue = () => tone(0.6, 0.3, 0.32, 0.18);
  blockWalls(k, stone, blue);
  tiles(k, stone, () => blue().multiplyScalar(0.7));
  arches(k, stone, () => blue().multiplyScalar(1.2));
  k.box(9, 0.4, 30, mat(0x2a3040, "stone", { repeat: [4, 12] }), [0, 5.5, -9]);
  chains(k, [[-2.2, 5.1, -3.4, 11], [2.3, 5.1, -5.6, 16], [-1.4, 5.1, -8.4, 13], [1.8, 5.1, -2.2, 7]]);
  const iron = mat(0x4a5062, "plates", { metalness: 0.7, roughness: 0.45 });
  const bar = new THREE.CylinderGeometry(0.045, 0.045, 3, 8);
  const bars: { p: V3 }[] = [];
  for (const z of [-6.2, -11.2, -16.2]) {
    k.mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshBasicMaterial({ color: 0x030408 }), [3.36, 1.5, z], [0, -Math.PI / 2, 0], undefined, false);
    for (let i = 0; i < 7; i++) bars.push({ p: [3.28, 1.5, z - 1.1 + i * 0.37] });
  }
  k.many(bar, iron, bars);
  // red banners
  const cloth = text(128, 256, (g) => {
    g.fillStyle = "#8d1420";
    g.fillRect(0, 0, 128, 256);
    g.strokeStyle = "#e0a13a";
    g.lineWidth = 6;
    g.strokeRect(9, -10, 110, 250);
    g.fillStyle = "#e0a13a";
    g.beginPath();
    g.arc(64, 96, 26, 0, 7);
    g.fill();
    g.fillRect(46, 110, 36, 24);
    g.fillStyle = "#8d1420";
    for (const x of [54, 74]) g.fillRect(x - 6, 88, 12, 13);
    for (const x of [54, 64, 74]) g.fillRect(x - 2, 118, 4, 16);
  });
  const flags: THREE.Mesh[] = [];
  for (const [x, z, r] of [[3.32, -3.0, -1], [-3.32, -6.4, 1], [3.32, -9.9, -1]]) flags.push(k.mesh(new THREE.PlaneGeometry(0.95, 1.9, 6, 10), new THREE.MeshStandardMaterial({ map: cloth, side: THREE.DoubleSide, roughness: 0.9 }), [x, 3.4, z], [0, (r * Math.PI) / 2, 0]));
  const fire: THREE.Sprite[] = [];
  for (const p of [[3.05, 2.5, -1.7], [-3.0, 2.7, -4.6], [3.05, 2.7, -8.2], [-3.05, 2.7, -11.8]] as V3[]) k.torch(p, fire);
  mist(k, 0x6f86c8);
  const ash = new Weather("points", k.lite ? 60 : 130, EMBER, [0, 0.35, 0], 0.05, [8, 5, 16], 1);
  k.add(ash.mesh);
  return {
    kit: k, sky: [0x05070f, 0x0a0e1a], fog: [0x0c1322, 0.055], hemi: [0x86a6e0, 0x1d1c28, 0.95], key: { c: 0x9fc0ff, i: 1.7, p: [5, 7, 5] },
    a: { c: 0xffa054, i: 13, p: [2.7, 2.7, -1.6], f: 1 }, b: { c: 0xff7a2c, i: 22, p: [-2.4, 2.9, -5.0], f: 1 }, rim: [0x2fc8ff, 0xff8a3c],
    exit: new Exit(k, level, { slab: iron, frame: mat(0x343a4c, "plates", { metalness: 0.7, roughness: 0.5 }), glow: 0x2fd6ff, move: "up" }),
    update(t) {
      flicker(fire, t);
      ash.update(t);
      flags.forEach((f, i) => (f.rotation.z = Math.sin(t * 0.8 + i) * 0.02));
    },
  };
};

// ------------------------------------------------------------ 2 jungle
function leafGeo(w: number, l: number, bend: number) {
  const g = new THREE.PlaneGeometry(w, l, 4, 8).translate(0, l / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const u = p.getY(i) / l;
    const shape = Math.pow(Math.sin(Math.min(1, u * 0.92 + 0.08) * Math.PI), 0.7);
    const x = p.getX(i) * shape;
    p.setXYZ(i, x, p.getY(i) * (1 - u * u * 0.35 * bend), u * u * l * 0.6 * bend + Math.abs(x) * 0.45);
  }
  g.computeVertexNormals();
  return g;
}
function tree(k: Kit, x: number, z: number, r: number, h: number, bark: THREE.Material) {
  const g = new THREE.CylinderGeometry(1, 1, h, 26, 22, true).translate(0, h / 2, 0);
  const p = g.attributes.position;
  const f = rand() * 6;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = Math.atan2(p.getZ(i), p.getX(i));
    const q = r * (1 - (y / h) * 0.3) + r * 1.6 * Math.exp(-y * 2.1) * (0.45 + 0.55 * Math.pow(Math.abs(Math.sin(a * 2.5 + f)), 2)) + r * 0.07 * Math.sin(a * 9 + y * 1.4);
    p.setXYZ(i, Math.cos(a) * q + Math.sin(y * 0.7 + f) * r * 0.35, y, Math.sin(a) * q);
  }
  g.computeVertexNormals();
  k.mesh(g, bark, [x, -0.05, z]);
}
const jungle: Build = (k, level, models) => {
  k.ground(mat(0x4a5a30, "ground", { repeat: [12, 11] }), [40, 34, 1.4]);
  const bark = mat(0x6b5a44, "rock", { repeat: [3, 5], bump: 5 });
  tree(k, 2.0, -2.75, 0.4, 9, bark);
  for (const [x, z, r] of [[-4.9, -5.4, 0.5], [4.7, -6.6, 0.62], [-3.6, -9.6, 0.42], [3.4, -11.5, 0.5], [-6.2, -13, 0.7], [6.6, -3.2, 0.6], [5.6, -15, 0.8], [-1.2, -18, 0.6], [1.8, -20, 0.5]]) tree(k, x, z, r, 10, bark);
  const leaf = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.55, side: THREE.DoubleSide });
  const green = () => tone(0.29, 0.5, 0.22, 0.14);
  // ferns
  const ferns: { p: V3; r: V3; s: number; c: THREE.Color }[] = [];
  for (let i = 0; i < (k.lite ? 34 : 70); i++) {
    const side = i % 2 ? 1 : -1, z = between(-17, 2.4);
    let x = side * between(2.5, 6);
    if (side < 0 && z > -3.2) x = -between(4.6, 6);
    if (side > 0 && z > 0) x = between(3.2, 5.5);
    const s = between(0.6, 1.4);
    for (let j = 0; j < 8; j++) ferns.push({ p: [x, 0.02, z], r: [0, 0, 0], s: s * between(0.8, 1.1), c: green() }), (ferns[ferns.length - 1].r = [0.35, (j / 8) * 6.28 + rand() * 0.4, 0]);
  }
  k.many(leafGeo(0.24, 1.05, 1), leaf, ferns);
  // canopy and hanging leaves
  const top: typeof ferns = [];
  for (let i = 0; i < (k.lite ? 150 : 320); i++) top.push({ p: [between(-7, 7), between(4.2, 7.5), between(-19, 1)], r: [between(1.6, 2.9), rand() * 6.28, between(-0.5, 0.5)], s: between(1, 2.2), c: green().multiplyScalar(0.7) });
  k.many(leafGeo(0.42, 1.1, 0.8), leaf, top);
  // vines
  const vine = mat(0x46602c, "rock");
  for (let i = 0; i < 13; i++) {
    const x = between(-4, 4), z = between(-12, -2.6), y = between(1.6, 3.4), dx = between(-1, 1);
    k.mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x - dx, 7, z), new THREE.Vector3(x - dx * 0.4, 5, z + 0.2), new THREE.Vector3(x, y, z), ...(i % 3 ? [] : [new THREE.Vector3(x + dx, 4.4, z - 0.3), new THREE.Vector3(x + dx * 2, 7, z)])]), 24, 0.032, 6), vine, undefined, undefined, undefined, false);
  }
  const old = mat(0xffffff, "stone");
  ruin(k, old, () => tone(0.24, 0.14, 0.33));
  const moss: typeof ferns = [];
  for (let i = 0; i < 46; i++) moss.push({ p: [-3.42, between(1.4, 4), DOOR_Z + (rand() > 0.5 ? 1 : -1) * between(0.95, 2.6)], r: [2.7, 1.57 + between(-0.6, 0.6), 0], s: between(0.35, 0.8), c: green() });
  k.many(leafGeo(0.3, 0.9, 0.7), leaf, moss);
  rocks(k, mat(0x6d7460, "rock"), [[-2.9, 0.1, -3.9, 0.5], [3.7, 0.15, 0.3, 0.55], [-3.2, 0.1, 1.6, 0.6], [2.1, 0, -5.4, 0.35]]);
  shafts(k, 0xbfe8b0, [[-1.6, 4, -4], [1.4, 4, -6.5], [-2.8, 4, -9], [3, 4, -9.5]], 0.13);
  mist(k, 0x7fae8c, 0.16);
  const bugs = new Weather("points", k.lite ? 40 : 90, 0xd8ff6a, [0.1, 0.08, 0], 0.06, [10, 4, 16], 1);
  k.add(bugs.mesh);
  const snake = new Serpent(models.snake!, "anaconda");
  k.add(snake.root);
  return {
    kit: k, sky: [0x10241f, 0x2f5a48], fog: [0x2c5244, 0.052], hemi: [0xd8e8d0, 0x3a3a20, 1.35], key: { c: 0xfff0c8, i: 2.6, p: [3.5, 8, 4] },
    a: { c: 0xfff0a0, i: 9, p: [2.0, 3.0, 1.2] }, b: { c: 0xb8ffb0, i: 22, p: [-1.8, 3.2, -6] }, rim: [0x5cffb0, 0xffd27a],
    exit: new Exit(k, level, { slab: mat(0x8c9478, "glyphs"), frame: mat(0x6c745c, "stone"), glow: 0x5cff9a, move: "up" }),
    monster: snake,
    update(t, dt, threat) {
      bugs.update(t);
      snake.update(t, dt, threat);
    },
  };
};

// ------------------------------------------------------------ 3 ship
const ship: Build = (k, level, models) => {
  const wood = mat(0x7a5a40, "planks", { repeat: [3.4, 7], roughness: 0.55 });
  k.mesh(new THREE.PlaneGeometry(8.2, 28).rotateX(-Math.PI / 2), wood, [0, 0, -9]);
  const dark = mat(0x4c3626, "planks", { roughness: 0.7 });
  const posts: { p: V3; s: V3 }[] = [];
  for (let z = -22; z < 5; z += 1.05) for (const s of [-1, 1]) if (!(s < 0 && z > -3 && z < 1.4)) posts.push({ p: [s * 3.85, 0.5, z], s: [0.12, 1, 0.12] });
  for (const s of [-1, 1]) posts.push({ p: [s * 3.85, 1.05, -12.8], s: [0.2, 0.13, 19.4] }, { p: [s * 3.85, 0.1, -9], s: [0.25, 0.24, 28] });
  posts.push({ p: [3.85, 1.05, 1], s: [0.2, 0.13, 9] });
  k.many(UNIT, dark, posts, true);
  // cabin with the exit
  k.many(UNIT, wood, Array.from({ length: 5 }, (_, i) => ({ p: [-3.95, 0.35 + i * 0.7, DOOR_Z + 1.95] as V3, s: [0.7, 0.68, 1.3] as V3 })).concat(Array.from({ length: 5 }, (_, i) => ({ p: [-3.95, 0.35 + i * 0.7, DOOR_Z - 1.75] as V3, s: [0.7, 0.68, 0.95] as V3 })), { p: [-3.95, 3.65, DOOR_Z + 0.2], s: [1.1, 0.3, 5.2] }), true);
  const rope = mat(0x8a7450, "rock");
  for (const z of [-7.6, -14.6]) {
    k.mesh(new THREE.CylinderGeometry(0.16, 0.24, 11, 14), dark, [-0.6, 5.4, z]);
    k.mesh(new THREE.CylinderGeometry(0.09, 0.09, 7, 10), dark, [-0.6, 5.6, z], [0, 0, Math.PI / 2]);
    const sail = new THREE.PlaneGeometry(6.2, 3.4, 14, 10), p = sail.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos((p.getX(i) / 6.2) * Math.PI) * Math.cos((p.getY(i) / 3.4) * Math.PI) * 0.8 + Math.sin(p.getX(i) * 6) * 0.03);
    sail.computeVertexNormals();
    k.mesh(sail, mat(0x8f8674, "ground", { side: THREE.DoubleSide }), [-0.6, 7.4, z + 0.2]);
    for (const [a, b] of [[-3.8, 1.1], [3.8, 1.1], [-3.8, 1.1]]) k.mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(a, b, z + 2), new THREE.Vector3(-0.6, 9, z)), 2, 0.022, 5), rope, undefined, undefined, undefined, false);
  }
  for (const [x, z] of [[3.1, 0.9], [2.7, -4.2], [-2.9, -5.8], [3.2, -8.3]]) {
    k.mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.85, 18), wood, [x, 0.43, z]);
    for (const y of [0.18, 0.68]) k.mesh(new THREE.TorusGeometry(0.325, 0.022, 6, 24).rotateX(Math.PI / 2), mat(0x3c4048, undefined, { metalness: 0.8, roughness: 0.4 }), [x, y, z]);
  }
  const lamps: THREE.Mesh[] = [];
  for (const p of [[3.75, 1.7, -1.6], [-3.6, 2.6, -3.6], [-0.6, 2.6, -7.3]] as V3[]) {
    lamps.push(k.mesh(new THREE.SphereGeometry(0.1, 14, 10), glowMat(0xffb04a, 2), p, undefined, undefined, false));
    k.add(halo(0xffa040, 2.6, 0.55), p);
  }
  const sea = water(0x16465c, 0.85);
  k.mesh(new THREE.PlaneGeometry(90, 90, 80, 80).rotateX(-Math.PI / 2), sea.m, [0, -2.1, -18], undefined, undefined, false);
  const foam = halo(0xa8d8e8, 7, 0.25);
  foam.scale.set(9, 2, 1);
  k.add(foam, [6.2, -0.9, -4]);
  const rain = new Weather("rain", k.lite ? 420 : 1100, 0x9fc4de, [-2.5, -15, 1], 0.42, [16, 8, 20], 0.42);
  k.add(rain.mesh);
  const snake = new Serpent(models.snake!, "sea");
  const arms = new Tentacles(k.lite ? 2 : 4);
  k.add(snake.root);
  k.add(arms.root);
  return {
    kit: k, sky: [0x060d18, 0x2a4a60], fog: [0x182e40, 0.042], hemi: [0x9fc6e8, 0x1c2830, 1.2], key: { c: 0xb4d8ff, i: 1.9, p: [5, 7, 4] },
    a: { c: 0xffb35c, i: 16, p: [2.9, 2.0, -0.6], f: 0.4 }, b: { c: 0x3fd0ff, i: 34, p: [2.0, 3.4, -5.5] }, rim: [0x52d8ff, 0xffb060],
    exit: new Exit(k, level, { slab: mat(0x6c5038, "planks", { repeat: [1, 1] }), frame: mat(0x5a6270, "plates", { metalness: 0.7, roughness: 0.4 }), glow: 0x3fe0ff, move: "slide" }),
    monster: snake, sway: 1,
    update(t, dt, threat) {
      sea.u.t.value = t;
      rain.update(t);
      snake.update(t, dt, threat);
      arms.update(t, threat);
      lamps.forEach((l, i) => l.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.06));
    },
  };
};

// ------------------------------------------------------------ 4 train
const train: Build = (k, level) => {
  const steel = mat(0x5b6474, "plates", { metalness: 0.45, roughness: 0.5, repeat: [1, 1] });
  const trim = mat(0x8a3a2c, "plates", { metalness: 0.3, roughness: 0.5 });
  k.mesh(new THREE.PlaneGeometry(7.4, 28).rotateX(-Math.PI / 2), mat(0x3d4452, "plates", { repeat: [4, 15], metalness: 0.4, roughness: 0.45 }), [0, 0, -9]);
  k.box(1.5, 0.02, 28, mat(0x7a2230, "ground", { repeat: [1, 12] }), [0.2, 0.012, -9]);
  k.box(7.6, 0.3, 28, mat(0x747d8c, "plates", { repeat: [4, 14], metalness: 0.3 }), [0, 4.1, -9]);
  const wall: { p: V3; s: V3 }[] = [], band: { p: V3; s: V3 }[] = [];
  for (const s of [-1, 1])
    for (let z = -22; z < 5; z += 2.4) {
      if (s < 0 && Math.abs(z - DOOR_Z) < 1.7) continue;
      wall.push({ p: [s * 3.75, 0.6, z], s: [0.3, 1.2, 2.38] }, { p: [s * 3.75, 3.45, z], s: [0.3, 1.1, 2.38] }, { p: [s * 3.75, 2.05, z - 1.1], s: [0.3, 1.8, 0.24] });
      band.push({ p: [s * 3.6, 1.18, z], s: [0.1, 0.09, 2.38] }, { p: [s * 3.6, 2.9, z], s: [0.1, 0.09, 2.38] });
    }
  for (const z of [DOOR_Z - 1.62, DOOR_Z + 1.62]) wall.push({ p: [-3.75, 1.95, z], s: [0.3, 3.9, 0.7] });
  wall.push({ p: [-3.75, 3.7, DOOR_Z], s: [0.3, 0.7, 2.6] });
  k.many(UNIT, steel, wall);
  k.many(UNIT, trim, band);
  // seats
  const seat = mat(0x1f4d78, "ground"), leg = mat(0x2a2e38, undefined, { metalness: 0.7, roughness: 0.4 });
  const pads: { p: V3; s: V3; r?: V3 }[] = [], legs: { p: V3; s: V3 }[] = [];
  for (const s of [-1, 1])
    for (let z = -3.6; z > -21; z -= 2.1) {
      pads.push({ p: [s * 2.75, 0.5, z], s: [1.4, 0.18, 0.62] }, { p: [s * 2.75, 1.05, z - 0.3], s: [1.4, 1.05, 0.16], r: [-0.12, 0, 0] }, { p: [s * 2.75, 1.66, z - 0.37], s: [1.2, 0.22, 0.17], r: [-0.12, 0, 0] });
      legs.push({ p: [s * 2.1, 0.22, z], s: [0.07, 0.44, 0.5] }, { p: [s * 3.4, 0.22, z], s: [0.07, 0.44, 0.5] });
    }
  pads.push({ p: [3.0, 0.5, -1.2], s: [0.9, 0.18, 1.8] }, { p: [3.4, 1.05, -1.2], s: [0.16, 1.05, 1.8] });
  k.many(UNIT, seat, pads, true);
  k.many(UNIT, leg, legs);
  const chrome = mat(0xc8d0dc, undefined, { metalness: 0.9, roughness: 0.2 });
  for (const s of [-1.2, 1.6]) k.mesh(new THREE.CylinderGeometry(0.025, 0.025, 26, 8), chrome, [s, 3.3, -9], [Math.PI / 2, 0, 0], undefined, false);
  const straps: THREE.Group[] = [];
  for (let i = 0; i < 12; i++) {
    const g = new THREE.Group();
    k.box(0.035, 0.42, 0.015, mat(0x20232c), [0, -0.2, 0], undefined, g);
    k.mesh(new THREE.TorusGeometry(0.085, 0.014, 8, 20), chrome, [0, -0.48, 0], undefined, g, false);
    k.add(g, [i % 2 ? 1.6 : -1.2, 3.3, -1.8 - i * 1.0]);
    straps.push(g);
  }
  for (const [x, z] of [[-2.4, -2.55], [2.2, 0.2]]) k.mesh(new THREE.CylinderGeometry(0.03, 0.03, 4, 10), chrome, [x, 2, z]);
  const tubes: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  for (let z = 1; z > -22; z -= 3.4) {
    tubes.push(k.mesh(new THREE.BoxGeometry(0.22, 0.05, 1.7), glowMat(0xd8f0ff, 1.6), [0.2, 3.92, z], undefined, undefined, false) as (typeof tubes)[0]);
    k.add(halo(0xbfe0ff, 2.4, 0.22), [0.2, 3.7, z]);
  }
  // the world rushing past
  const passing: { o: THREE.Object3D; v: number }[] = [];
  const shade = new THREE.MeshBasicMaterial({ color: 0x0b1526 });
  for (let i = 0; i < 34; i++) {
    const s = i % 2 ? 1 : -1;
    const g = new THREE.Group();
    if (i % 5 === 0) {
      k.box(0.12, 6, 0.12, shade, [0, 2, 0], undefined, g);
      k.mesh(new THREE.SphereGeometry(0.13, 10, 8), glowMat(0xffc46a, 2), [0, 3.1, 0], undefined, g, false);
      const h = halo(0xffa648, 2.6, 0.7);
      h.position.y = 3.1;
      g.add(h);
    } else {
      const hh = between(3, 6);
      for (let q = 0; q < 3; q++) k.mesh(new THREE.ConeGeometry(1.1 - q * 0.25, hh * 0.5, 8), shade, [0, hh * (0.25 + q * 0.26), 0], undefined, g, false);
    }
    k.add(g, [s * between(5.4, 10), -0.8, between(-32, 12)]);
    passing.push({ o: g, v: 1 });
  }
  // embankment and the second track, seen through the open door
  const land = mat(0x24344e, "ground", { repeat: [8, 10] });
  k.mesh(new THREE.PlaneGeometry(30, 60).rotateX(-Math.PI / 2), land, [-19, -1.15, -8], undefined, undefined, false);
  const rail = mat(0x9fb4d0, undefined, { metalness: 0.9, roughness: 0.25 });
  for (const x of [-6.4, -7.7]) k.box(0.08, 0.12, 60, rail, [x, -1.03, -8]);
  const ties: { p: V3; s: V3 }[] = Array.from({ length: 50 }, (_, i) => ({ p: [-7.05, -1.12, -28 + i], s: [2.1, 0.08, 0.3] }));
  const sleepers = k.many(UNIT, mat(0x4a3a2c, "planks"), ties);
  const moon = k.mesh(new THREE.CircleGeometry(1.6, 40), new THREE.MeshBasicMaterial({ color: 0xe8f0ff, fog: false }), [-24, 9, -16], [0, 0.9, 0], undefined, false);
  k.add(halo(0x9fc0ff, 11, 0.45), [-23.6, 9, -15.8]);
  moon.renderOrder = -1;
  const wind = new Weather("rain", k.lite ? 90 : 220, 0xbfd8ff, [0.4, -0.6, 26], 1.1, [22, 6, 26], 0.22);
  k.add(wind.mesh, [-13.5, 0, 0]);
  return {
    kit: k, sky: [0x050a18, 0x16284a], fog: [0x0c1730, 0.035], hemi: [0xb4d0ff, 0x282430, 1.15], key: { c: 0xcfe2ff, i: 1.6, p: [3, 7, 5] },
    a: { c: 0xe8f4ff, i: 14, p: [0.6, 3.5, 0.6], f: 0.15 }, b: { c: 0xbfe0ff, i: 26, p: [0.2, 3.4, -5.6], f: 2 }, rim: [0x58c8ff, 0xffa060],
    exit: new Exit(k, level, { slab: trim, frame: mat(0xaab2c0, "plates", { metalness: 0.7, roughness: 0.35 }), glow: 0xffb42e, move: "slide" }, null),
    jump: true, sway: 0.35,
    update(t, dt) {
      for (const p of passing) {
        p.o.position.z += dt * 26;
        if (p.o.position.z > 12) p.o.position.z -= 46;
      }
      sleepers.position.z = (t * 26) % 1;
      land.map!.offset.y = (t * 4.3) % 1;
      wind.update(t);
      straps.forEach((s, i) => (s.rotation.z = Math.sin(t * 2.2 + i * 0.3) * 0.16));
      tubes.forEach((l, i) => l.material.color.setScalar(i % 3 === 2 && Math.sin(t * 17 + i) + Math.sin(t * 5.3) > 0.9 ? 0.25 : 1.6));
    },
  };
};

// ------------------------------------------------------------ 5 desert tomb
const tomb: Build = (k, level) => {
  const sand = mat(0xc79a5c, "ground", { repeat: [12, 11] });
  k.ground(sand, [40, 34, 1.5]);
  const wall = mat(0xffffff, "glyphs");
  const c = () => tone(0.095, 0.42, 0.45, 0.14);
  blockWalls(k, wall, c, 5, 3.9, 1.05, [1.2, 1.9]);
  const pillar = mat(0xd0a468, "glyphs", { repeat: [2, 3] });
  for (const z of [-3.9, -8.2, -12.6, -17])
    for (const s of [-1, 1]) {
      k.mesh(new THREE.CylinderGeometry(0.42, 0.52, 4.6, 20), pillar, [s * 2.85, 2.2, z]);
      k.box(1.25, 0.35, 1.25, mat(0xb98d54, "stone"), [s * 2.85, 0.15, z]);
      k.mesh(new THREE.CylinderGeometry(0.72, 0.42, 0.6, 20), mat(0x2f7f8a, "stone"), [s * 2.85, 4.7, z]);
    }
  // jackal guards
  const gold = mat(0xd8a436, undefined, { metalness: 0.75, roughness: 0.32 });
  for (const [x, z, r] of [[3.1, -0.4, -1.2], [-3.05, -2.75, 1.0]]) {
    const g = new THREE.Group();
    k.box(0.7, 0.4, 0.7, mat(0xa87c48, "glyphs"), [0, 0.2, 0], undefined, g);
    k.mesh(new THREE.CapsuleGeometry(0.17, 0.55, 6, 16), mat(0x191a22, undefined, { roughness: 0.4 }), [0, 0.85, 0], undefined, g);
    k.mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.14, 20), gold, [0, 1.16, 0], undefined, g);
    k.mesh(new THREE.SphereGeometry(0.15, 20, 14), mat(0x191a22, undefined, { roughness: 0.4 }), [0, 1.36, 0], undefined, g);
    k.mesh(new THREE.ConeGeometry(0.09, 0.32, 12).rotateX(Math.PI / 2), mat(0x191a22, undefined, { roughness: 0.4 }), [0, 1.33, 0.2], undefined, g);
    for (const s of [-1, 1]) {
      k.mesh(new THREE.ConeGeometry(0.055, 0.32, 8), gold, [s * 0.09, 1.6, -0.02], undefined, g);
      k.mesh(new THREE.SphereGeometry(0.022, 8, 6), glowMat(0x4fe8ff, 2.4), [s * 0.06, 1.4, 0.13], undefined, g, false);
    }
    k.add(g, [x, 0, z], [0, r, 0]);
  }
  for (const [x, z, s] of [[1.9, 1.5, 0.3], [2.35, 1.1, 0.22], [-2.7, 1.5, 0.28]]) k.mesh(new THREE.LatheGeometry([[0, 0], [0.5, 0], [0.9, 0.7], [0.75, 1.3], [0.35, 1.7], [0.5, 1.95]].map(([a, b]) => new THREE.Vector2(a * s, b * s)), 24), mat(0xb0623a, "stone", { side: THREE.DoubleSide }), [x, 0, z]);
  rocks(k, sand, [[2.2, -0.05, -4.6, 1.25, 0.42], [-3.1, 0, -6, 0.9, 0.35], [1.2, -0.05, -14, 1.6, 0.4]]);
  shafts(k, 0xffd890, [[1.0, 4, -3.4], [-1.5, 4, -6.8], [2.4, 4, -10], [-0.6, 4, -13]], 0.2);
  const fire: THREE.Sprite[] = [];
  for (const p of [[-3.2, 2.5, -4.9], [3.2, 2.5, -6.1], [-3.2, 2.5, -10.4]] as V3[]) k.torch(p, fire);
  const dust = new Weather("points", k.lite ? 80 : 190, 0xffdca0, [0.5, -0.06, 0.2], 0.05, [10, 5, 16], 0.8);
  k.add(dust.mesh);
  const worm = new Worm();
  k.add(worm.root);
  return {
    kit: k, sky: [0x3a2412, 0xc98a48], fog: [0x6b4522, 0.05], hemi: [0xffe0b0, 0x4a3018, 1.1], key: { c: 0xffdca0, i: 2.6, p: [4, 8, 3.5] },
    a: { c: 0xffc070, i: 14, p: [2.6, 2.6, 0.8], f: 0.5 }, b: { c: 0xff9a40, i: 32, p: [-1.6, 3, -5.6], f: 1 }, rim: [0x58d8ff, 0xffb050],
    exit: new Exit(k, level, { slab: mat(0xd8ae70, "glyphs"), frame: gold, glow: 0x46e6e0, move: "up" }, 0xfff0c8),
    monster: worm,
    update(t, dt, threat) {
      flicker(fire, t);
      dust.update(t);
      worm.update(t, dt, threat);
    },
  };
};

// ------------------------------------------------------------ 6 frozen peak
const snowy: Build = (k, level) => {
  k.ground(mat(0xdcebfa, "ground", { repeat: [12, 11], bump: 0.8, roughness: 0.7 }), [44, 34, 1.7]);
  const rock = mat(0x6f8096, "rock"), ice = new THREE.MeshPhysicalMaterial({ color: 0x9fdcff, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.82, emissive: 0x0d3f66 });
  const snow = mat(0xe8f3ff, "ground", { bump: 0.6 }), pine = mat(0x1f4a44, "ground");
  for (let i = 0; i < 15; i++) {
    const s = i % 2 ? 1 : -1, z = -2.8 - i * 1.15, x = s * between(3.9, 6.8), h = between(2.6, 4.8);
    k.mesh(new THREE.CylinderGeometry(0.1, 0.15, 1, 8), mat(0x4a3628, "rock"), [x, 0.4, z]);
    for (let q = 0; q < 4; q++) {
      const r = (1.1 - q * 0.24) * (h / 4), y = 0.7 + q * h * 0.21;
      k.mesh(new THREE.ConeGeometry(r, h * 0.36, 11), pine, [x, y + 0.2, z], [0, rand() * 3, 0]);
      k.mesh(new THREE.ConeGeometry(r * 0.86, h * 0.27, 11), snow, [x, y + 0.33, z], [0, rand() * 3, 0]);
    }
  }
  for (const [x, z, h] of [[-13, -30, 15], [6, -36, 20], [19, -28, 14], [-26, -24, 13]]) {
    const g = new THREE.ConeGeometry(h * 0.85, h, 22, 14), p = g.attributes.position, col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i), n = Math.sin(p.getX(i) * 1.7) * 0.6 + Math.sin(p.getZ(i) * 2.3 + y) * 0.5;
      p.setX(i, p.getX(i) + n * 0.5), p.setZ(i, p.getZ(i) + n * 0.4);
      const w = smoothstep(y / h + n * 0.1, -0.12, 0.08);
      col.set([lerp(0.09, 0.62, w), lerp(0.14, 0.74, w), lerp(0.24, 0.92, w)], i * 3);
    }
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    k.mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, fog: false }), [x, h / 2 - 2, z], undefined, undefined, false);
  }
  const shard = new THREE.ConeGeometry(0.3, 1, 5);
  k.many(shard, ice, Array.from({ length: 34 }, (_, i) => {
    const s = i % 2 ? 1 : -1, z = between(-14, 2.2);
    return { p: [s < 0 && z > -3 ? -between(4.3, 5) : s * between(2.7, 4.2), 0.3, z] as V3, s: [between(0.6, 1.5), between(0.9, 2.6), between(0.6, 1.5)] as V3, r: [between(-0.35, 0.35), rand() * 3, between(-0.35, 0.35)] as V3 };
  }), true);
  rocks(k, rock, [[-4.4, 0.7, 1.4, 1.2], [-4.5, 0.9, -3.5, 1.5], [-4.6, 3.4, -0.8, 1.3, 0.7], [3.9, 0.2, -1.2, 0.8]]);
  rocks(k, snow, [[-4.45, 1.35, 1.4, 1.15, 0.45], [-4.5, 1.85, -3.5, 1.45, 0.5], [-4.5, 3.9, -0.8, 1.35, 0.4], [3.9, 0.68, -1.2, 0.75, 0.3], [-3.2, 0, 1.7, 0.8, 0.3]]);
  const fall = new Weather("points", k.lite ? 420 : 1000, 0xeef6ff, [-1.1, -1.25, 0.5], 0.075, [16, 7, 20], 0.95);
  k.add(fall.mesh);
  mist(k, 0xbfdcff, 0.2);
  const aurora = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { t: { value: 0 } },
    vertexShader: "varying vec2 u; uniform float t; void main(){ u = uv; vec3 p = position; p.z += sin(p.x*.25+t*.4)*2.5; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }",
    fragmentShader: "varying vec2 u; uniform float t; void main(){ float r = .55+.45*sin(u.x*46.+sin(u.x*9.+t)*3.+t*.7); float a = smoothstep(0.,.18,u.y)*pow(1.-u.y,1.6)*r*smoothstep(0.,.15,u.x)*smoothstep(1.,.85,u.x); gl_FragColor = vec4(mix(vec3(.1,1.,.6),vec3(.5,.2,1.),u.y*1.3),a*.55); }",
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(60, 13, 50, 1), aurora);
  k.add(sky, [-2, 14.5, -34]);
  return {
    kit: k, sky: [0x061530, 0x2f5f94], fog: [0x456f9c, 0.034], hemi: [0xcfe6ff, 0x5a7090, 1.25], key: { c: 0xe4f1ff, i: 1.8, p: [4, 8, 4] },
    a: { c: 0xffb060, i: 9, p: [1.8, 1.9, 1.7], f: 0.5 }, b: { c: 0x58e0ff, i: 24, p: [-2, 3, -5] }, rim: [0x70e0ff, 0xffc080],
    exit: new Exit(k, level, { slab: mat(0x8aa0b8, "plates", { metalness: 0.55, roughness: 0.35 }), frame: mat(0x5d7188, "plates", { metalness: 0.5, roughness: 0.4 }), glow: 0x58e6ff, move: "split" }),
    boss: "yeti",
    update(t) {
      fall.update(t);
      aurora.uniforms.t.value = t;
    },
  };
};

// ------------------------------------------------------------ 7 rooftop
const roof: Build = (k, level) => {
  const floor = mat(0x3c4456, "ground", { repeat: [10, 26], roughness: 0.22, metalness: 0.35, bump: 0.7 });
  k.mesh(new THREE.PlaneGeometry(9, 28).rotateX(-Math.PI / 2), floor, [0, 0, -9]);
  const brick = mat(0x5a5f74, "stone");
  blockWalls(k, brick, () => tone(0.68, 0.16, 0.34, 0.12), 2, 4.25, 0.42, [0.8, 1.1]);
  k.many(UNIT, brick, Array.from({ length: 42 }, (_, i) => {
    const row = Math.floor(i / 7), z = DOOR_Z - 2.9 + (i % 7) * 0.98 + (row % 2) * 0.3;
    const gap = Math.abs(z - DOOR_Z) < 1.42 && row < 5;
    return { p: [gap ? -9 : -3.95, gap ? -5 : row * 0.62 + 0.31, z] as V3, s: [0.75, 0.6, 0.96] as V3, c: tone(0.02, 0.3, 0.26) };
  }), true);
  // skyline
  const windows = (n: number) => text(128, 256, (g) => {
    g.fillStyle = "#070a14";
    g.fillRect(0, 0, 128, 256);
    for (let y = 6; y < 250; y += 12) for (let x = 6; x < 122; x += 12) if (rand() > 0.52) (g.fillStyle = ["#ffd58a", "#ffb45e", "#9fdcff", "#f4f0e0"][Math.floor(rand() * 4 + n) % 4]), (g.globalAlpha = 0.35 + rand() * 0.65), g.fillRect(x, y, 7, 7);
    g.globalAlpha = 1;
  });
  const faces = [0, 1, 2].map((n) => new THREE.MeshBasicMaterial({ map: windows(n), fog: true }));
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, z = 3 - i * 1.15, h = between(9, 26), w = between(3, 5.5);
    k.mesh(new THREE.BoxGeometry(w, h, w), faces[i % 3], [s * between(9, 17), h / 2 - 11, z], undefined, undefined, false);
  }
  for (let i = 0; i < 9; i++) {
    const h = between(16, 34);
    k.mesh(new THREE.BoxGeometry(5, h, 5), faces[i % 3], [-20 + i * 5, h / 2 - 12, -34 - rand() * 6], undefined, undefined, false);
  }
  // neon signs
  const neon = (word: string, color: string, w: number, h: number, vertical = false) => {
    const m = text(vertical ? 128 : 512, vertical ? 512 : 128, (g) => {
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.strokeStyle = g.fillStyle = color;
      g.shadowColor = color;
      g.shadowBlur = 22;
      g.lineWidth = 6;
      g.strokeRect(12, 12, g.canvas.width - 24, g.canvas.height - 24);
      g.font = "800 78px monospace";
      if (vertical) word.split("").forEach((c, i) => g.fillText(c, 64, 62 + (i * 392) / Math.max(1, word.length - 1)));
      else g.fillText(word, 256, 68);
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: m, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(1.8, 1.8, 1.8), side: THREE.DoubleSide, fog: false }));
  };
  const signs = [k.add(neon("PYTHON", "#ff3fae", 4.4, 1.1), [2.3, 4.7, -9.6], [0, -0.25, 0]), k.add(neon("HACK", "#35e6ff", 0.8, 3.2, true), [4.3, 3.2, -4.6], [0, -0.7, 0]), k.add(neon("OPEN", "#9d6bff", 2.4, 0.6), [-3.4, 4.7, -3.6], [0, 0.8, 0])];
  const pipe = mat(0x7a8496, "plates", { metalness: 0.6, roughness: 0.4 });
  for (const [x, z] of [[3.1, -2.6], [-2.9, -6.4], [3.0, -8]]) {
    k.box(1.2, 0.9, 1.1, pipe, [x, 0.45, z]);
    k.mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 24), mat(0x20242e), [x, 0.93, z]);
  }
  const tank = mat(0x7a5638, "planks", { repeat: [5, 1] });
  k.mesh(new THREE.CylinderGeometry(1.3, 1.3, 2.2, 26), tank, [-4.9, 4.2, -9.5]);
  k.mesh(new THREE.ConeGeometry(1.5, 0.9, 26), mat(0x4a4f5c, "plates"), [-4.9, 5.75, -9.5]);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.box(0.12, 3.2, 0.12, pipe, [-4.9 + x * 0.85, 1.5, -9.5 + z * 0.85]);
  for (const [x, z, h] of [[3.9, -6.2, 4], [-3.9, -5, 3]]) k.mesh(new THREE.CylinderGeometry(0.02, 0.04, h, 6), pipe, [x, h / 2, z]);
  const rain = new Weather("rain", k.lite ? 480 : 1200, 0xa9c8ff, [-0.8, -14, 0.4], 0.45, [16, 8, 20], 0.4);
  k.add(rain.mesh);
  mist(k, 0x7a5cc0, 0.13);
  return {
    kit: k, sky: [0x070614, 0x3a1c58], fog: [0x1f1638, 0.034], hemi: [0xb0a8ff, 0x241c34, 1.15], key: { c: 0xb8c4ff, i: 1.6, p: [4, 8, 5] },
    a: { c: 0xff7ac8, i: 14, p: [2.8, 2.9, -1.6], f: 0.15 }, b: { c: 0x35d8ff, i: 38, p: [-1.4, 3.2, -5.6] }, rim: [0x35e0ff, 0xff4fb0],
    exit: new Exit(k, level, { slab: mat(0x6a7288, "plates", { metalness: 0.6, roughness: 0.4 }), frame: mat(0x3a4054, "plates", { metalness: 0.6, roughness: 0.4 }), glow: 0xff4fc0, move: "slide" }, null),
    jump: true,
    update(t) {
      rain.update(t);
      signs.forEach((s, i) => ((s.material as THREE.MeshBasicMaterial).opacity = Math.sin(t * 31 + i * 9) + Math.sin(t * 2.7 + i * 4) > 1.72 ? 0.25 : 1));
    },
  };
};

// ------------------------------------------------------------ 8 lava cave
const lava: Build = (k, level) => {
  const rock = mat(0x5a4a48, "rock", { bump: 4 });
  k.ground(mat(0x5c4a46, "rock", { repeat: [2, 10], bump: 4 }), [6.6, 34, 0.25], -9, 1.5);
  const flow = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: "varying vec2 p; varying float d; void main(){ p = (modelMatrix*vec4(position,1.)).xz; vec4 q = modelViewMatrix*vec4(position,1.); d = -q.z; gl_Position = projectionMatrix*q; }",
    fragmentShader: `varying vec2 p; varying float d; uniform float t;
      float h(vec2 q){ return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5); }
      float n(vec2 q){ vec2 i=floor(q),f=fract(q); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec2 q=p*.9+vec2(0.,t*.35); float a=n(q+n(q*1.6+t*.15)*1.6)*.6+n(q*3.1)*.4; float c=smoothstep(.34,.62,a);
      vec3 col=mix(vec3(2.6,.62,.05),vec3(.42,.04,.01),c); col=mix(col,vec3(.08,.02,.02),smoothstep(.6,.75,a)); gl_FragColor=vec4(mix(col,vec3(.5,.12,.04),1.-exp(-d*.03)),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
  });
  k.mesh(new THREE.PlaneGeometry(60, 44).rotateX(-Math.PI / 2), flow, [0, -0.45, -14], undefined, undefined, false);
  for (const s of [-1, 1])
    for (let i = 0; i < 9; i++) rocks(k, rock, [[s * between(9.5, 12), between(0.4, 1.6), 1 - i * 2.8, between(1.9, 2.7), between(2.4, 4)]]);
  rocks(k, rock, [[-4.6, 0.5, 1.5, 1.2, 1.7], [-4.7, 0.7, -3.6, 1.4, 2], [-4.6, 3.7, -0.8, 1.6, 0.8], [3.6, 0, 0.9, 0.55]]);
  const spike = new THREE.ConeGeometry(0.4, 1, 7);
  k.many(spike, rock, Array.from({ length: 48 }, (_, i) => ({ p: [between(-7, 7), 6.7 + rand(), 2 - i * 0.48] as V3, s: [between(0.7, 1.8), between(1.4, 4.4), between(0.7, 1.8)] as V3, r: [Math.PI, rand() * 3, 0] as V3 })));
  k.many(spike, rock, Array.from({ length: 24 }, (_, i) => ({ p: [(i % 2 ? 1 : -1) * between(3.7, 5), 0.2, -3.6 - i * 0.7] as V3, s: [between(0.6, 1.3), between(1, 3), between(0.6, 1.3)] as V3 })), true);
  k.box(30, 0.5, 40, mat(0x241a1c, "rock", { repeat: [6, 8] }), [0, 7.6, -14]);
  const falls = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 0.8, 0.12), toneMapped: false }));
  k.add(falls, [5.4, 3, -9], [0, -0.6, 0]);
  k.add(halo(0xff5a1a, 9, 0.6), [5, 2.4, -8.6]);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) k.add(halo(0xff4a14, 6, 0.3), [s * 4.8, 0, -1 - i * 4]);
  chains(k, [[-1.9, 6.4, -3.2, 26], [2.6, 6.4, -4.4, 30]]);
  const ash = new Weather("points", k.lite ? 150 : 340, 0xff8a30, [0.1, 1.1, 0], 0.065, [12, 6, 18], 1);
  k.add(ash.mesh);
  return {
    kit: k, sky: [0x120505, 0x3a0f08], fog: [0x4a1a0c, 0.04], hemi: [0xffc0a0, 0x7a2408, 1.5], key: { c: 0xffd0b0, i: 2.1, p: [4, 7, 5] },
    a: { c: 0xff6a1e, i: 32, p: [3.6, 0.7, -0.6], f: 0.6 }, b: { c: 0xff4a10, i: 46, p: [-2.8, 0.9, -5.6], f: 0.6 }, rim: [0x48d0ff, 0xff6a1a],
    exit: new Exit(k, level, { slab: mat(0x3a3238, "stone", { metalness: 0.3 }), frame: mat(0x241e24, "stone", { metalness: 0.4 }), glow: 0xff7a1e, move: "up" }, 0xffe0a8),
    boss: "golem",
    update(t) {
      flow.uniforms.t.value = t;
      ash.update(t);
    },
  };
};

// ------------------------------------------------------------ 9 laboratory
const lab: Build = (k, level) => {
  const white = mat(0xb8c6d6, "plates", { metalness: 0.4, roughness: 0.35 });
  tiles(k, mat(0xffffff, "plates", { metalness: 0.45, roughness: 0.25 }), () => tone(0.58, 0.14, 0.32, 0.05));
  blockWalls(k, white, () => tone(0.58, 0.12, 0.5, 0.06), 3, 3.75, 1.35, [1.9, 2.1]);
  k.box(8.4, 0.3, 28, mat(0x4a5668, "plates", { repeat: [4, 14], metalness: 0.4 }), [0, 4.2, -9]);
  const line = glowMat(0x2fd8ff, 1.8);
  const lines: { p: V3; s: V3 }[] = [];
  for (const s of [-1, 1]) {
    lines.push({ p: [s * 3.36, 0.06, s < 0 ? -12.6 : -9], s: [0.04, 0.05, s < 0 ? 20 : 28] }, { p: [s * 3.36, 3.96, -9], s: [0.05, 0.06, 28] });
    for (let z = -4; z > -22; z -= 4) lines.push({ p: [s * 3.33, 2, z], s: [0.05, 3.9, 0.06] });
  }
  for (let z = 0; z > -22; z -= 4) lines.push({ p: [0, 4.03, z], s: [5, 0.04, 0.12] });
  k.many(UNIT, line, lines);
  // tanks with things inside
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fffd0, transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0, depthWrite: false });
  const goo = new THREE.MeshBasicMaterial({ color: 0x2fe89a, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false });
  const base = mat(0x2c3444, "plates", { metalness: 0.7, roughness: 0.35 });
  const things: THREE.Mesh[] = [], bubbles: THREE.Mesh[] = [];
  const bub = new THREE.MeshBasicMaterial({ color: 0xbfffe4, transparent: true, opacity: 0.7 });
  for (const [x, z] of [[2.8, -2.7], [-2.85, -4.9], [2.8, -6.9], [-2.85, -9.4], [2.8, -11.5]]) {
    k.mesh(new THREE.CylinderGeometry(0.72, 0.8, 0.4, 28), base, [x, 0.2, z]);
    k.mesh(new THREE.CylinderGeometry(0.75, 0.7, 0.35, 28), base, [x, 3.15, z]);
    k.mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.6, 28, 1, true), glass, [x, 1.7, z], undefined, undefined, false);
    k.mesh(new THREE.CylinderGeometry(0.56, 0.56, 2.55, 24), goo, [x, 1.7, z], undefined, undefined, false);
    things.push(k.mesh(boulder(things.length % 3), mat(0x4f8f6a, "rock", { roughness: 0.4, emissive: 0x0b3322 }), [x, 1.6, z], undefined, undefined, false));
    things[things.length - 1].scale.set(0.24, 0.42, 0.22);
    k.add(halo(0x2fffa0, 3, 0.28), [x, 1.7, z]);
    for (let i = 0; i < 5; i++) bubbles.push(k.mesh(new THREE.SphereGeometry(between(0.02, 0.05), 8, 6), bub, [x + between(-0.35, 0.35), between(0.5, 2.9), z + between(0, 0.4)], undefined, undefined, false));
  }
  // screens
  const shown = [0, 1].map((n) => text(256, 160, (g) => {
    g.fillStyle = "#04141f";
    g.fillRect(0, 0, 256, 160);
    g.fillStyle = g.strokeStyle = n ? "#ffb33a" : "#35e0ff";
    for (let i = 0; i < 9; i++) g.fillRect(12, 14 + i * 15, 20 + rand() * 90, 6);
    g.lineWidth = 3;
    g.beginPath();
    for (let x = 0; x < 110; x += 5) g.lineTo(136 + x, 80 + Math.sin(x * 0.2 + n) * 22 + rand() * 18);
    g.stroke();
    g.strokeRect(130, 20, 116, 120);
  }));
  for (const [x, y, z, n] of [[3.36, 2.3, -0.2, 0], [3.36, 2.3, -4.8, 1], [-3.36, 2.3, -2.95, 1], [-3.36, 2.3, -7.1, 0]]) {
    k.mesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: shown[n], toneMapped: false, color: new THREE.Color(1.3, 1.3, 1.3) }), [x, y, z], [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0], undefined, false);
  }
  mist(k, 0x58c8e0, 0.1);
  const bots = new Drones(3);
  k.add(bots.root);
  return {
    kit: k, sky: [0x06101c, 0x0c2032], fog: [0x0e2436, 0.04], hemi: [0xc8e8ff, 0x24303e, 1.15], key: { c: 0xe4f4ff, i: 1.7, p: [3, 7, 5] },
    a: { c: 0x40dcff, i: 18, p: [2.4, 3.2, 0.2] }, b: { c: 0x38ff9c, i: 30, p: [1.2, 2.2, -5.4] }, rim: [0x38e0ff, 0x4dffa0],
    exit: new Exit(k, level, { slab: mat(0xaeb9c8, "plates", { metalness: 0.65, roughness: 0.3 }), frame: mat(0x39435a, "plates", { metalness: 0.7, roughness: 0.35 }), glow: 0x35d8ff, move: "split" }),
    monster: bots,
    update(t, dt, threat) {
      bots.update(t, dt, threat);
      things.forEach((o, i) => (o.position.y = 1.6 + Math.sin(t * 0.7 + i) * 0.14), things.length);
      things.forEach((o) => (o.rotation.y = t * 0.3));
      for (const b of bubbles) if ((b.position.y += dt * 0.5) > 2.9) b.position.y = 0.45;
    },
  };
};

// ------------------------------------------------------------ 10 castle
const castle: Build = (k, level) => {
  const stone = mat(0xffffff, "stone");
  const c = () => tone(0.76, 0.14, 0.28, 0.14);
  blockWalls(k, stone, c, 11, 3.85);
  tiles(k, mat(0xffffff, "stone", { roughness: 0.4 }), () => (rand() > 0.5 ? tone(0.75, 0.12, 0.3, 0.04) : tone(0.75, 0.1, 0.13, 0.03)));
  arches(k, stone, () => c().multiplyScalar(1.25), [-4.4, -9.4, -14.4]);
  k.box(1.9, 0.03, 26, mat(0x8a1024, "ground", { repeat: [2, 22] }), [0.25, 0.02, -10]);
  for (const s of [-1, 1]) k.box(0.09, 0.035, 26, mat(0xd8a436, undefined, { metalness: 0.7, roughness: 0.35 }), [0.25 + s * 0.96, 0.022, -10]);
  // stained glass
  const pane = (n: number) => text(256, 512, (g) => {
    const cols = [["#ff3b5c", "#ffb02e", "#7a3cff"], ["#2fd0ff", "#7a3cff", "#ff4fa0"]][n % 2];
    g.beginPath();
    g.moveTo(10, 512);
    g.lineTo(10, 150);
    g.quadraticCurveTo(20, 40, 128, 6);
    g.quadraticCurveTo(236, 40, 246, 150);
    g.lineTo(246, 512);
    g.clip();
    for (let y = 0; y < 9; y++) for (let x = 0; x < 5; x++) (g.fillStyle = cols[(x * 7 + y * 5 + n) % 3]), (g.globalAlpha = 0.45 + rand() * 0.55), g.fillRect(x * 52, y * 58, 52, 58);
    g.globalAlpha = 1;
    g.strokeStyle = "#0a0612";
    g.lineWidth = 7;
    for (let i = 0; i < 6; i++) g.strokeRect(i * 52, -10, 52, 540);
    for (let i = 0; i < 9; i++) g.strokeRect(-10, i * 58, 280, 58);
    g.lineWidth = 9;
    g.beginPath();
    g.arc(128, 170, 62, 0, 7);
    g.stroke();
    g.fillStyle = cols[1];
    g.fill();
    g.stroke();
  });
  const panes = [pane(0), pane(1)];
  let i = 0;
  for (const [x, z] of [[3.42, -2.2], [3.42, -6.9], [-3.42, -6.9], [3.42, -11.9], [-3.42, -11.9]]) {
    k.mesh(new THREE.PlaneGeometry(1.7, 3.4), new THREE.MeshBasicMaterial({ map: panes[i++ % 2], transparent: true, toneMapped: false, color: new THREE.Color(1.15, 1.15, 1.15) }), [x, 3.3, z], [0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0], undefined, false);
    k.add(halo(i % 2 ? 0xff5a7a : 0x7a6cff, 4.4, 0.3), [x * 0.9, 3.2, z]);
  }
  shafts(k, 0xc890ff, [[2.0, 3.6, -2.6], [1.8, 3.6, -7], [-1.6, 3.6, -7.4]], 0.15);
  // throne
  const gold = mat(0xd8a436, undefined, { metalness: 0.8, roughness: 0.3 });
  const th = new THREE.Group();
  for (let s = 0; s < 3; s++) k.box(4.4 - s * 0.8, 0.22, 2.4 - s * 0.4, stone, [0, 0.11 + s * 0.22, 0], undefined, th);
  k.box(1.4, 0.5, 1, mat(0x5a1022, "ground"), [0, 0.95, 0.1], undefined, th);
  k.box(1.6, 2.8, 0.25, gold, [0, 2.1, -0.45], undefined, th);
  k.box(1.25, 2.3, 0.1, mat(0x5a1022, "ground"), [0, 2.0, -0.29], undefined, th);
  for (const s of [-1, 1]) {
    k.box(0.2, 0.9, 1.1, gold, [s * 0.8, 1.2, 0.1], undefined, th);
    k.mesh(new THREE.ConeGeometry(0.16, 0.7, 4), gold, [s * 0.68, 3.8, -0.45], undefined, th);
  }
  k.mesh(new THREE.ConeGeometry(0.2, 1, 4), gold, [0, 3.9, -0.45], undefined, th);
  k.add(th, [0.25, 0, -13]);
  // skulls and candles
  const bone = mat(0xd8cfb4, "ground", { bump: 0.5 });
  for (const [x, z] of [[2.9, 1.0], [3.15, 0.6], [2.75, 0.5], [2.95, 0.72], [-2.85, 1.5]]) {
    const g = new THREE.Group();
    k.mesh(new THREE.SphereGeometry(0.15, 18, 14), bone, [0, 0.15, 0], undefined, g);
    k.box(0.15, 0.1, 0.13, bone, [0, 0.05, 0.07], undefined, g);
    for (const s of [-1, 1]) k.mesh(new THREE.SphereGeometry(0.036, 10, 8), glowMat(0x180606, 1), [s * 0.055, 0.155, 0.125], undefined, g, false);
    k.add(g, [x, x === 2.95 ? 0.24 : 0, z], [0, -0.6 + rand(), 0]);
  }
  const fire: THREE.Sprite[] = [], small: THREE.Sprite[] = [];
  for (const p of [[-3.1, 2.7, -4.3], [3.1, 2.7, -4.3], [-3.1, 2.7, -9.3], [3.1, 2.7, -9.3]] as V3[]) k.torch(p, fire, 0xb48cff);
  for (let q = 0; q < 9; q++) {
    const x = [3.2, 3.0, 3.3, 2.7, -2.6, -2.8, 3.1, 2.8, 2.6][q], z = [-0.8, -1.0, -1.15, -1.1, -3.5, -3.3, 1.5, 1.6, 1.35][q], h = between(0.18, 0.5);
    k.mesh(new THREE.CylinderGeometry(0.045, 0.055, h, 12), mat(0xe6dcc0), [x, h / 2, z]);
    k.torch([x, h, z], small, 0xffffff, false);
  }
  mist(k, 0x7a58b8, 0.16);
  const ash = new Weather("points", k.lite ? 60 : 130, 0xc07aff, [0, 0.35, 0], 0.05, [8, 6, 16], 1);
  k.add(ash.mesh);
  return {
    kit: k, sky: [0x0a0614, 0x1c1030], fog: [0x170d28, 0.05], hemi: [0xb8a0ff, 0x201828, 1.0], key: { c: 0xd0c0ff, i: 1.7, p: [5, 7, 5] },
    a: { c: 0xffa054, i: 20, p: [2.7, 1.6, 0.4], f: 1 }, b: { c: 0xa060ff, i: 44, p: [-1.8, 3, -5], f: 0.6 }, rim: [0xa070ff, 0xff8a3c],
    exit: new Exit(k, level, { slab: mat(0x4a3428, "planks", { repeat: [1.4, 1] }), frame: gold, glow: 0xc06aff, move: "up" }, 0xf0d8ff),
    boss: "king",
    update(t) {
      flicker(fire, t);
      flicker(small, t, 0.28);
      ash.update(t);
    },
  };
};

const BUILD: Build[] = [prison, jungle, ship, train, tomb, snowy, roof, lava, lab, castle];
export function buildWorld(level: number, lite: boolean, models: Partial<Record<ModelName, Model>>) {
  reseed(placeOf(level) + 3);
  return BUILD[placeOf(level)](new Kit(lite), level, models);
}
