import * as THREE from "three";

// Reads the characters sculpted by scripts/hackers/models/sculpt.py.
type Head = { count: number; index: number; wide: boolean; lo: number[]; hi: number[]; groups: [number, number, number][]; bones: [string, number, [number, number, number]][] };
export type Model = { geo: THREE.BufferGeometry; bones: Head["bones"] };
export type ModelName = "hero" | "victim" | "zombie" | "brute" | "snake" | "yeti";
/** Angle of the arms in the sculpted pose. */
const ARM = 0.62;

const cache = new Map<ModelName, Promise<Model>>();
export function loadModel(name: ModelName) {
  let p = cache.get(name);
  if (!p) {
    p = read(name);
    cache.set(name, p);
    p.catch(() => cache.delete(name));
  }
  return p;
}

async function read(name: string): Promise<Model> {
  const r = await fetch(`/hackers/models/${name}.bin`);
  if (!r.ok) throw new Error(`Model ${name}: ${r.status}`);
  let b = await r.arrayBuffer();
  const sig = new Uint8Array(b, 0, 2);
  if (sig[0] === 0x1f && sig[1] === 0x8b) b = await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
  const size = new DataView(b).getUint32(0, true);
  const h: Head = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, size)));
  let at = 4 + size;
  const take = (bytes: number) => {
    const from = at;
    at += bytes + (-bytes & 3);
    return from;
  };
  const n = h.count;
  const quant = new Uint16Array(b, take(n * 6), n * 3);
  const normal = new Int8Array(b, take(n * 3), n * 3);
  const rgb = new Uint8Array(b, take(n * 3), n * 3);
  const bi = new Uint8Array(b, take(n * 4), n * 4);
  const bw = new Uint8Array(b, take(n * 4), n * 4);
  const index = h.wide ? new Uint32Array(b, take(h.index * 4), h.index) : new Uint16Array(b, take(h.index * 2), h.index);
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) {
    const k = i % 3;
    pos[i] = h.lo[k] + ((h.hi[k] - h.lo[k]) * quant[i]) / 65535;
    col[i] = Math.pow(rgb[i] / 255, 2.2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("normal", new THREE.BufferAttribute(normal, 3, true));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  geo.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(bi, 4));
  geo.setAttribute("skinWeight", new THREE.BufferAttribute(bw, 4, true));
  geo.setIndex(new THREE.BufferAttribute(index, 1));
  for (const g of h.groups) geo.addGroup(...g);
  return { geo, bones: h.bones };
}

/** A coloured edge of light, like the glow of the laptop and the torches in a film still. */
/** How far the blood has spread from the bite, in metres of the resting body. */
export const STAIN = { value: 0 };
export const RIM = { cool: { value: new THREE.Color(0x2fc8ff) }, warm: { value: new THREE.Color(0xff8a3c) }, power: { value: 1 } };
export function rimLight(m: THREE.MeshStandardMaterial, amount: number, extra = "") {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { rimCool: RIM.cool, rimWarm: RIM.warm, rimPower: RIM.power, stain: STAIN });
    if (extra) s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vRest;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRest = position;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", `#include <common>\nuniform vec3 rimCool, rimWarm; uniform float rimPower, stain;${extra ? "\nvarying vec3 vRest;" : ""}`)
      .replace(
        "#include <opaque_fragment>",
        `float rimF = pow(1. - clamp(dot(normal, normalize(vViewPosition)), 0., 1.), 2.6);
         outgoingLight += rimF * rimPower * ${amount.toFixed(2)} * mix(rimCool, rimWarm, smoothstep(-.35, .55, normal.x)) * (.25 + diffuseColor.rgb * 1.6);
         ${extra}
         #include <opaque_fragment>`
      );
  };
  m.customProgramCacheKey = () => `rim${amount}${extra}`;
  return m;
}
export type Look = { cloth?: number; skin?: number; bright?: number; eyes?: number; extra?: string };
/** Order: cloth, skin, glowing, hair, hard and shiny. */
export function skinSet(look: Look = {}): THREE.Material[] {
  const mk = (rough: number, color = 0xffffff, metal = 0, rim = 0.8) => {
    const m = rimLight(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough, metalness: metal, color }), rim, look.extra);
    m.color.multiplyScalar(look.bright ?? 1);
    return m;
  };
  const glow = new THREE.MeshBasicMaterial({ vertexColors: look.eyes === undefined, color: look.eyes ?? 0xffffff, toneMapped: false });
  glow.color.multiplyScalar(1.6);
  return [mk(0.86, look.cloth), mk(0.62, look.skin), glow, mk(0.42, 0xffffff, 0, 1.1), mk(0.32, 0xffffff, 0.35, 1.2)];
}

/** A sculpted body with bones. With every joint at zero the arms hang straight down. */
export class Rig {
  root = new THREE.Group();
  bone: Record<string, THREE.Bone> = {};
  mesh: THREE.SkinnedMesh;
  constructor(model: Model, public mats: THREE.Material[], shadow: boolean) {
    const list = model.bones.map(([name]) => {
      const b = new THREE.Bone();
      b.name = name;
      this.bone[name] = b;
      return b;
    });
    const world = model.bones.map(([, , p]) => new THREE.Vector3(...p));
    const spin = model.bones.map(([n]) => (/^(arm|fore|hand)/.test(n) ? (n.endsWith("L") ? -ARM : ARM) : 0));
    const z = new THREE.Vector3(0, 0, 1);
    model.bones.forEach(([, up], i) => {
      if (up < 0) this.root.add(list[i]);
      else list[up].add(list[i]);
      const p = world[i].clone();
      if (up >= 0) p.sub(world[up]).applyAxisAngle(z, -spin[up]);
      list[i].position.copy(p);
      list[i].rotation.z = spin[i] - (up >= 0 ? spin[up] : 0);
    });
    this.mesh = new THREE.SkinnedMesh(model.geo, mats);
    this.mesh.castShadow = shadow;
    this.mesh.frustumCulled = false;
    this.root.updateMatrixWorld(true);
    this.mesh.bind(new THREE.Skeleton(list), new THREE.Matrix4());
    this.root.add(this.mesh);
    for (const b of list) b.rotation.set(0, 0, 0);
  }
  dispose() {
    this.mesh.skeleton.dispose();
    for (const m of this.mats) m.dispose();
  }
}
