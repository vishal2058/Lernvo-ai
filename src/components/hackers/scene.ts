import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Boy, Zombie } from "./characters";

export type Region = { x: number; y: number; w: number; h: number };
const rand = (() => {
  let s = 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
})();
const lerp = THREE.MathUtils.lerp;
const MINT = new THREE.Color(0x4dffb8);
const RED = new THREE.Color(0xff3b2f);
const DOOR_Z = -0.75;

function stoneTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#b8b6b4";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 120 + rand() * 120;
    g.fillStyle = `rgba(${v},${v - 4},${v + 6},${0.1 + rand() * 0.25})`;
    const r = rand() * rand() * 11 + 0.6;
    g.beginPath();
    g.ellipse(rand() * 256, rand() * 256, r, r * (0.5 + rand() * 0.6), rand() * 3, 0, 7);
    g.fill();
  }
  g.strokeStyle = "rgba(40,34,52,.5)";
  for (let i = 0; i < 7; i++) {
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    let x = rand() * 256, y = rand() * 256;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) g.lineTo((x += (rand() - 0.5) * 50), (y += (rand() - 0.4) * 42));
    g.stroke();
  }
  // darker edges make each block look worn
  const e = g.createRadialGradient(128, 128, 70, 128, 128, 185);
  e.addColorStop(0, "rgba(20,14,30,0)");
  e.addColorStop(1, "rgba(20,14,30,.6)");
  g.fillStyle = e;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
function glowTexture(stops: [number, string][]) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [o, col] of stops) r.addColorStop(o, col);
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}
function flameTexture() {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  for (const [w, h, col] of [[26, 112, "rgba(255,80,20,.6)"], [19, 86, "rgba(255,150,40,.85)"], [11, 56, "rgba(255,238,160,1)"]] as const) {
    g.filter = "blur(4px)";
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(32, 122 - h);
    g.bezierCurveTo(32 + w * 0.4, 122 - h * 0.6, 32 + w, 122 - h * 0.45, 32 + w * 0.7, 112);
    g.quadraticCurveTo(32, 128, 32 - w * 0.7, 112);
    g.bezierCurveTo(32 - w, 122 - h * 0.45, 32 - w * 0.4, 122 - h * 0.6, 32, 122 - h);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function glyphTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.font = "bold 44px monospace";
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  "01{}()[]=:def+*%".split("").forEach((ch, i) => g.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34));
  return new THREE.CanvasTexture(c);
}

type Beat = "idle" | "win" | "caught" | "enter";

export class JailScene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private boy = new Boy();
  private zombies: Zombie[] = [];
  private door = new THREE.Group();
  private lamps: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>[] = [];
  private bolts: THREE.Mesh[] = [];
  private portal!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private beam!: THREE.Sprite;
  private flames: THREE.Sprite[] = [];
  private torchA = new THREE.PointLight(0xffa054, 22, 13, 1.7);
  private torchB = new THREE.PointLight(0xff7a2c, 30, 14, 1.7);
  private laptopLight = new THREE.PointLight(0x5dffc0, 0.7, 4.5, 1.6);
  private doorLight = new THREE.PointLight(0x9fe8ff, 0, 10, 1.6);
  private screenGlow!: THREE.MeshBasicMaterial;
  private rings: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private wave!: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  private glyphs!: THREE.InstancedMesh;
  private glyphData: { x: number; y: number; z: number; v: number; s: number }[] = [];
  private embers!: THREE.Points;
  private raf = 0;
  private last = 0;
  private t = 0;
  private region: Region = { x: 0, y: 0, w: 1, h: 1 };
  private size = { w: 1, h: 1 };
  private threat = 0;
  private threatNow = 0;
  private opened = 0;
  private scan = 0;
  private scanOn = false;
  private shake = 0;
  private flash = 0;
  private flashColor = MINT;
  private waveT = 9;
  private beat: Beat = "idle";
  private beatT = 0;
  private done: (() => void) | null = null;
  private slow = 0;
  private frames = 0;
  private ratio: number;
  private calm: boolean;

  constructor(private canvas: HTMLCanvasElement, private lite: boolean, calm: boolean) {
    this.calm = calm;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: "high-performance" });
    this.ratio = Math.min(devicePixelRatio, lite ? 1.6 : 1.75);
    this.r.setPixelRatio(this.ratio);
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.25;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color(0x0b0814);
    this.scene.fog = new THREE.FogExp2(0x100d18, 0.06);
    this.build();
    if (!lite) {
      this.composer = new EffectComposer(this.r);
      this.composer.addPass(new RenderPass(this.scene, this.cam));
      this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.42, 0.45, 0.95);
      this.composer.addPass(this.bloom);
      this.composer.addPass(new OutputPass());
    }
  }

  // ------------------------------------------------------------ building the jail
  private build() {
    const S = this.scene;
    const tex = stoneTexture();
    const stone = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 2.2, roughness: 0.95 });
    const iron = new THREE.MeshStandardMaterial({ color: 0x4a4c5c, metalness: 0.75, roughness: 0.45 });
    const wood = new THREE.MeshStandardMaterial({ color: 0x6e4527, roughness: 0.9, map: tex });

    S.add(new THREE.HemisphereLight(0xa9b0cc, 0x2b2424, 0.95));
    const moon = new THREE.DirectionalLight(0xc3cfee, 1.55);
    moon.position.set(5, 7, 5);
    moon.target.position.set(-0.5, 0, -2);
    moon.castShadow = true;
    moon.shadow.mapSize.setScalar(this.lite ? 1024 : 2048);
    moon.shadow.bias = -0.0012;
    moon.shadow.normalBias = 0.03;
    Object.assign(moon.shadow.camera, { left: -6, right: 6, top: 7, bottom: -7, near: 1, far: 26 });
    S.add(moon, moon.target);

    // walls and floor are hundreds of separate, slightly uneven blocks
    const blocks: { p: THREE.Vector3; s: THREE.Vector3; r: number; c: THREE.Color }[] = [];
    const tint = () => new THREE.Color().setHSL(0.62 + rand() * 0.12, 0.02 + rand() * 0.05, 0.33 + rand() * 0.24);
    for (const side of [-1, 1]) {
      for (let row = 0; row < 9; row++) {
        let z = -23 + (row % 2) * -0.6;
        while (z < 5) {
          const len = 0.95 + rand() * 0.55;
          const mid = z + len / 2;
          const y = row * 0.6 + 0.3;
          const inDoor = side < 0 && Math.abs(mid - DOOR_Z) < 1.02 + len / 2 - 0.35 && y < 2.9;
          if (!inDoor) blocks.push({ p: new THREE.Vector3(side * (3.75 + rand() * 0.13), y, mid), s: new THREE.Vector3(0.7, 0.575, len - 0.035), r: (rand() - 0.5) * 0.03, c: tint() });
          z += len;
        }
      }
    }
    for (let x = -3; x <= 3; x++)
      for (let z = -22; z < 5; z++)
        blocks.push({ p: new THREE.Vector3(x * 1.1, -0.15 - rand() * 0.035, z + (x % 2 ? 0.5 : 0)), s: new THREE.Vector3(1.07, 0.3, 0.97), r: 0, c: tint().multiplyScalar(0.72) });
    const box = new THREE.BoxGeometry(1, 1, 1);
    const wall = new THREE.InstancedMesh(box, stone, blocks.length);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    blocks.forEach((b, i) => {
      q.setFromEuler(new THREE.Euler(b.r, b.r * 1.5, b.r));
      wall.setMatrixAt(i, m.compose(b.p, q, b.s));
      wall.setColorAt(i, b.c);
    });
    wall.receiveShadow = true;
    S.add(wall);
    // arches
    const archBits: THREE.Matrix4[] = [];
    for (const z of [-3.6, -8.6, -13.6, -18.6])
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI;
        q.setFromEuler(new THREE.Euler(0, 0, a));
        archBits.push(new THREE.Matrix4().compose(new THREE.Vector3(Math.cos(a) * 3.35, 2.5 + Math.sin(a) * 2.1, z), q, new THREE.Vector3(0.75, 0.62, 0.95)));
      }
    for (const z of [-3.6, -8.6, -13.6, -18.6])
      for (const s of [-1, 1]) for (let y = 0; y < 5; y++) archBits.push(new THREE.Matrix4().compose(new THREE.Vector3(s * 3.35, y * 0.52 + 0.26, z), new THREE.Quaternion(), new THREE.Vector3(0.72, 0.5, 0.95)));
    const arch = new THREE.InstancedMesh(box, stone, archBits.length);
    archBits.forEach((x, i) => {
      arch.setMatrixAt(i, x);
      arch.setColorAt(i, tint().multiplyScalar(1.15));
    });
    S.add(arch);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(9, 0.4, 30), new THREE.MeshStandardMaterial({ color: 0x3a3346, roughness: 1 }));
    roof.position.set(0, 5.5, -9);
    S.add(roof);

    // hanging chains and cell bars along the right wall
    const link = new THREE.TorusGeometry(0.06, 0.017, 6, 12);
    for (const [x, z, n] of [[-2.2, -3.4, 11], [2.3, -5.6, 16], [-1.4, -8.4, 13], [1.8, -2.2, 7]] as const) {
      const chain = new THREE.InstancedMesh(link, iron, n);
      for (let i = 0; i < n; i++) {
        q.setFromEuler(new THREE.Euler(0, (i % 2) * 1.57, 0));
        chain.setMatrixAt(i, m.compose(new THREE.Vector3(x, 5.1 - i * 0.095, z), q, new THREE.Vector3(0.8, 1.15, 1)));
      }
      S.add(chain);
    }
    const bar = new THREE.CylinderGeometry(0.045, 0.045, 3, 8);
    for (const z0 of [-6.2, -11.2, -16.2]) {
      const cell = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), new THREE.MeshBasicMaterial({ color: 0x050309 }));
      cell.position.set(3.36, 1.5, z0);
      cell.rotation.y = -Math.PI / 2;
      S.add(cell);
      for (let i = 0; i < 7; i++) {
        const b = new THREE.Mesh(bar, iron);
        b.position.set(3.28, 1.5, z0 - 1.1 + i * 0.37);
        S.add(b);
      }
    }

    // desk, crate seat and laptop
    const desk = new THREE.Group();
    desk.position.set(0.25, 0, 0.98);
    const part = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, ry = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      o.position.set(x, y, z);
      o.rotation.y = ry;
      o.castShadow = o.receiveShadow = true;
      desk.add(o);
      return o;
    };
    part(1.9, 0.13, 0.85, 0, 0.8, 0, stone);
    part(0.32, 0.75, 0.6, -0.72, 0.37, 0, stone, 0.06);
    part(0.32, 0.75, 0.6, 0.72, 0.37, 0, stone, -0.04);
    part(0.62, 0.46, 0.55, -0.02, 0.23, -0.98, new THREE.MeshStandardMaterial({ color: 0xb87a45, roughness: 0.9, map: tex }), 0.08);
    part(0.62, 0.025, 0.4, 0, 0.88, -0.12, iron);
    const lid = part(0.66, 0.42, 0.022, 0, 1.08, 0.13, new THREE.MeshStandardMaterial({ color: 0x23263a, metalness: 0.5, roughness: 0.4 }));
    lid.rotation.x = 0.28;
    this.screenGlow = new THREE.MeshBasicMaterial({ color: 0x5dffc0, toneMapped: false });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.37), this.screenGlow);
    scr.position.z = -0.013;
    scr.rotation.y = Math.PI;
    lid.add(scr);
    const mark = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 24), this.screenGlow);
    mark.position.z = 0.014;
    lid.add(mark);
    // a mug and a stack of books
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.15, 16), new THREE.MeshStandardMaterial({ color: 0xffc629, roughness: 0.5 }));
    mug.position.set(0.62, 0.94, 0.12);
    desk.add(mug);
    part(0.34, 0.06, 0.25, -0.65, 0.9, 0.08, new THREE.MeshStandardMaterial({ color: 0xc23b4e }), 0.25);
    part(0.3, 0.05, 0.22, -0.64, 0.955, 0.08, new THREE.MeshStandardMaterial({ color: 0x2f7fbf }), -0.1);
    S.add(desk);
    this.laptopLight.position.set(0.25, 1.2, 0.95);
    S.add(this.laptopLight);

    // iron door
    this.door.position.set(-3.52, 0, DOOR_Z);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.9, 1.9), new THREE.MeshStandardMaterial({ color: 0x565a70, metalness: 0.6, roughness: 0.5, bumpMap: tex, bumpScale: 1 }));
    slab.position.y = 1.45;
    slab.castShadow = true;
    this.door.add(slab);
    for (const y of [0.4, 1.45, 2.5]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 1.94), iron);
      band.position.y = y;
      this.door.add(band);
      for (let i = 0; i < 6; i++) {
        const rv = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), iron);
        rv.position.set(0.12, y, -0.8 + i * 0.32);
        this.door.add(rv);
      }
    }
    for (let i = 0; i < 4; i++) {
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), new THREE.MeshBasicMaterial({ color: RED, toneMapped: false }));
      lamp.position.set(0.17, 1.95, -0.54 + i * 0.36);
      this.door.add(lamp);
      this.lamps.push(lamp);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.8, 12), new THREE.MeshStandardMaterial({ color: 0xb9bfd6, metalness: 0.9, roughness: 0.25 }));
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(0.16, 0.72 + (i % 2) * 0.42, i < 2 ? -0.7 : 0.7);
      this.door.add(bolt);
      this.bolts.push(bolt);
    }
    S.add(this.door);
    // frame around the door
    for (const [y, z, h, d] of [[1.5, DOOR_Z - 1.14, 3.1, 0.34], [1.5, DOOR_Z + 1.14, 3.1, 0.34], [3.12, DOOR_Z, 0.36, 2.62]]) {
      const f = new THREE.Mesh(new THREE.BoxGeometry(0.5, h, d), iron);
      f.position.set(-3.42, y, z);
      S.add(f);
    }
    this.portal = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 2.95), new THREE.MeshBasicMaterial({ color: 0xd4f7ff, toneMapped: false }));
    this.portal.position.set(-4.0, 1.47, DOOR_Z);
    this.portal.rotation.y = Math.PI / 2;
    S.add(this.portal);
    this.beam = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: glowTexture([[0, "rgba(200,240,255,.9)"], [0.35, "rgba(130,205,255,.3)"], [1, "rgba(90,160,255,0)"]]), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
    );
    this.beam.position.set(-3.1, 1.5, DOOR_Z);
    this.beam.scale.set(5.5, 5.5, 1);
    S.add(this.beam);
    this.doorLight.position.set(-2.9, 1.6, DOOR_Z);
    S.add(this.doorLight);

    // torches
    const flame = flameTexture();
    const halo = glowTexture([[0, "rgba(255,170,80,.55)"], [0.4, "rgba(255,110,40,.16)"], [1, "rgba(255,80,20,0)"]]);
    for (const [x, y, z] of [[3.05, 2.6, -1.7], [-3.0, 2.7, -4.9], [3.05, 2.7, -8.8], [-3.05, 2.7, -12.6]]) {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.035, 0.6, 8), wood);
      stick.position.set(x, y - 0.35, z);
      stick.rotation.z = x > 0 ? 0.3 : -0.3;
      S.add(stick);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.07, 0.14, 10), iron);
      cup.position.set(x - Math.sign(x) * 0.09, y - 0.06, z);
      S.add(cup);
      const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flame, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
      f.center.set(0.5, 0.08);
      f.position.set(x - Math.sign(x) * 0.09, y - 0.03, z);
      S.add(f);
      this.flames.push(f);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, blending: THREE.AdditiveBlending, depthWrite: false }));
      h.position.set(x - Math.sign(x) * 0.1, y + 0.25, z);
      h.scale.setScalar(3.4);
      S.add(h);
    }
    this.torchA.position.set(2.7, 2.8, -1.6);
    this.torchB.position.set(-2.4, 2.9, -5.4);
    S.add(this.torchA, this.torchB);
    if (!this.lite) {
      const far = new THREE.PointLight(0xff6a24, 26, 13, 1.7);
      far.position.set(2.3, 2.8, -9);
      S.add(far);
    }

    // mist near the floor
    const mist = glowTexture([[0, "rgba(150,140,210,.22)"], [1, "rgba(120,110,190,0)"]]);
    for (let i = 0; i < 9; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mist, depthWrite: false, opacity: 0.8 }));
      s.position.set((rand() - 0.5) * 6, 0.35, -3 - i * 1.7);
      s.scale.set(5.5, 1.7, 1);
      S.add(s);
    }
    // embers
    const n = this.lite ? 50 : 110;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) pos.set([(rand() - 0.5) * 6.5, rand() * 4.5, 3 - rand() * 14], i * 3);
    const eg = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.embers = new THREE.Points(eg, new THREE.PointsMaterial({ color: 0xffa04d, size: 0.035, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }));
    S.add(this.embers);

    // hacking effects around the boy
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.95 + i * 0.24, 0.012, 6, 72, Math.PI * (1.2 + i * 0.25)),
        new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
      );
      ring.position.set(0.25, 1.25, 0.1);
      S.add(ring);
      this.rings.push(ring);
    }
    this.wave = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 8, 80), new THREE.MeshBasicMaterial({ color: MINT, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    this.wave.rotation.x = Math.PI / 2;
    this.wave.position.set(0.25, 0.7, 0.1);
    S.add(this.wave);

    const count = this.lite ? 44 : 90;
    const gm = new THREE.MeshBasicMaterial({ map: glyphTexture(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, color: MINT, toneMapped: false, side: THREE.DoubleSide });
    gm.onBeforeCompile = (sh) => {
      sh.vertexShader = "attribute float cell;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv = (vMapUv + vec2(mod(cell,4.), floor(cell/4.))) / 4.;");
    };
    const pg = new THREE.PlaneGeometry(0.15, 0.15);
    pg.setAttribute("cell", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, () => Math.floor(rand() * 16)), 1));
    this.glyphs = new THREE.InstancedMesh(pg, gm, count);
    this.glyphs.frustumCulled = false;
    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const d = 0.75 + rand() * 1.0;
      this.glyphData.push({ x: 0.25 + Math.cos(a) * d, y: rand() * 3.4, z: 0.1 + Math.sin(a) * d, v: 0.7 + rand() * 1.8, s: 0.6 + rand() });
    }
    S.add(this.glyphs);

    this.boy.root.position.set(0.25, 0, 0.02);
    S.add(this.boy.root);
    for (let i = 0; i < (this.lite ? 5 : 8); i++) {
      const z = new Zombie(i, !this.lite || i < 3);
      this.zombies.push(z);
      S.add(z.root);
    }
    this.placeZombies(true);
  }

  // ------------------------------------------------------------ controls used by the game
  setSize(w: number, h: number, region: Region) {
    const resized = w !== this.size.w || h !== this.size.h;
    this.size = { w, h };
    this.goal = region;
    if (resized) {
      this.region = { ...region };
      this.resize();
    }
  }
  private goal: Region = { x: 0, y: 0, w: 1, h: 1 };
  private resize() {
    const { w, h } = this.size;
    this.r.setPixelRatio(this.ratio);
    this.r.setSize(w, h, false);
    this.composer?.setPixelRatio(this.ratio);
    this.composer?.setSize(w, h);
    this.frame();
  }
  /** Aims the camera at the part of the screen that is not covered by the terminal. */
  private frame() {
    const g = this.region;
    const a = g.w / g.h;
    this.cam.aspect = a;
    const base = Math.tan(THREE.MathUtils.degToRad(20));
    this.cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.min(0.62, a < 1.25 ? (base * 1.25) / a : base)));
    this.cam.setViewOffset(g.w, g.h, -g.x, -g.y, this.size.w, this.size.h);
    this.cam.updateProjectionMatrix();
  }
  /** 0 = far down the corridor, 1 = right behind him */
  setThreat(v: number) {
    this.threat = v;
  }
  setSolved(n: number) {
    this.lamps.forEach((l, i) => l.material.color.copy(i < n ? MINT : RED));
    this.solved = n;
  }
  private solved = 0;
  type() {
    this.boy.energy = Math.min(1.4, this.boy.energy + 0.5);
  }
  scanning(on: boolean) {
    this.scanOn = on;
    if (this.beat === "idle") this.boy.mood = on ? "scan" : "type";
  }
  good() {
    this.flash = 1;
    this.flashColor = MINT;
    this.waveT = 0;
    this.kick(0.12);
    for (const z of this.zombies) z.stun = 0.9;
  }
  bad() {
    this.flash = 1;
    this.flashColor = RED;
    this.kick(0.3);
    this.boy.mood = "scared";
    setTimeout(() => this.beat === "idle" && this.boy.mood === "scared" && (this.boy.mood = "type"), 900);
  }
  private kick(n: number) {
    if (!this.calm) this.shake = Math.max(this.shake, n);
  }
  /** Door opens and the boy runs out. */
  win(done: () => void) {
    this.beat = "win";
    this.beatT = 0;
    this.done = done;
    this.boy.mood = "cheer";
  }
  caught(done: () => void) {
    this.beat = "caught";
    this.beatT = 0;
    this.done = done;
    this.threat = 1.02;
    this.boy.mood = "scared";
    this.kick(0.3);
  }
  /** Back at the desk of a fresh cell. */
  reset() {
    this.beat = "enter";
    this.beatT = 0;
    this.done = null;
    this.threat = this.threatNow = 0;
    this.opened = 0;
    this.setSolved(0);
    this.scanOn = false;
    this.boy.mood = "type";
    this.boy.root.position.set(0.25, 0, 0.02);
    this.boy.root.rotation.y = 0;
    this.boy.root.visible = true;
    this.placeZombies(true);
  }

  private placeZombies(snap = false) {
    const lead = lerp(-15.5, -0.95, Math.min(1.12, this.threatNow));
    this.zombies.forEach((z, i) => {
      const lane = [-0.55, 0.75, -1.5, 1.75, 0.1, -2.1, 1.1, -0.9][i];
      const back = [0, 0.7, 1.4, 2.0, 2.9, 3.4, 4.1, 4.8][i] * (1 - Math.max(0, this.threatNow - 0.85) * 1.7);
      const tz = lead - back;
      const near = THREE.MathUtils.smoothstep(this.threatNow, 0.6, 1.05);
      const tx = lerp(lane, 0.25 + lane * 0.62, near);
      if (snap) z.root.position.set(tx, 0, tz);
      else {
        z.root.position.x += (tx - z.root.position.x) * 0.06;
        z.root.position.z += (tz - z.root.position.z) * 0.08;
      }
      z.root.rotation.y = Math.atan2(0.25 - z.root.position.x, Math.max(0.4, 0.4 - z.root.position.z)) * 0.7;
    });
  }

  start() {
    this.last = performance.now();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      const raw = (now - this.last) / 1000;
      this.last = now;
      this.adapt(raw);
      this.step(Math.min(raw, 0.1));
      this.render();
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() {
    cancelAnimationFrame(this.raf);
  }
  /** Slow device: draw fewer pixels, then drop the glow pass. */
  private adapt(dt: number) {
    if (++this.frames < 40 || dt > 0.5) return;
    this.slow = this.slow * 0.96 + (dt > 0.028 ? 1 : 0) * 0.04;
    if (this.slow > 0.7 && this.frames > 90) {
      this.frames = 40;
      this.slow = 0;
      if (this.ratio > 1) this.ratio = Math.max(0.85, this.ratio * 0.78);
      else if (this.composer) {
        this.composer.dispose();
        this.composer = null;
      } else if (this.ratio > 0.65) this.ratio = 0.65;
      else return;
      this.resize();
    }
  }

  private step(dt: number) {
    const t = (this.t += dt);
    this.beatT += dt;
    this.threatNow += (this.threat - this.threatNow) * (1 - Math.exp(-dt * (this.beat === "caught" ? 5 : 2)));
    this.placeZombies();
    const g = this.region;
    const goal = this.goal;
    if (Math.abs(g.x - goal.x) + Math.abs(g.y - goal.y) + Math.abs(g.w - goal.w) + Math.abs(g.h - goal.h) > 0.5) {
      const k = 1 - Math.exp(-dt * 6);
      for (const key of ["x", "y", "w", "h"] as const) g[key] += (goal[key] - g[key]) * k;
      this.frame();
    }
    this.boy.fear = THREE.MathUtils.smoothstep(this.threatNow, 0.45, 0.95);

    // story beats
    const b = this.boy.root;
    if (this.beat === "win") {
      this.opened = THREE.MathUtils.smoothstep(this.beatT, 0.45, 1.5);
      if (this.beatT > 1.45) {
        this.boy.mood = "run";
        const u = THREE.MathUtils.smoothstep(this.beatT, 1.45, 2.75);
        // around the desk and out of the door
        b.position.x = lerp(0.25, -4.4, u);
        b.position.z = 0.02 + Math.sin(Math.min(1, u * 1.3) * Math.PI) * -0.1 + (DOOR_Z - 0.02) * u;
        b.rotation.y = lerp(b.rotation.y, -Math.PI / 2 - 0.15, 0.2);
      }
      if (this.beatT > 2.75) {
        b.visible = false;
        this.finish();
      }
    } else if (this.beat === "caught") {
      if (this.beatT > 0.5) this.boy.mood = "caught";
      if (this.beatT > 1.5) this.finish();
    } else if (this.beat === "enter" && this.beatT > 0.9) this.beat = "idle";

    this.boy.update(t, dt);
    this.zombies.forEach((z) => z.update(t, dt, this.beat === "caught" ? 1.7 : 1));

    // door
    this.door.position.y = this.opened * 2.85;
    this.bolts.forEach((o, i) => {
      const out = i < this.solved ? 0.34 : 0;
      const z = (i < 2 ? -0.7 : 0.7) * (1 - out);
      o.position.z += (z - o.position.z) * 0.14;
    });
    this.lamps.forEach((l, i) => l.scale.setScalar(i < this.solved ? 1.15 : 0.9 + Math.sin(t * 5 + i) * 0.12));
    this.portal.visible = this.opened > 0.01;
    this.beam.material.opacity = this.opened * 0.55;
    this.doorLight.intensity = this.opened * 17;

    // fire
    this.flames.forEach((f, i) => {
      const k = 1 + Math.sin(t * 13 + i * 3) * 0.09 + Math.sin(t * 23 + i) * 0.07;
      f.scale.set(0.46 * (2 - k), 0.92 * k, 1);
      f.material.rotation = Math.sin(t * 7 + i * 2) * 0.07;
    });
    this.torchA.intensity = 21 + Math.sin(t * 11) * 2.4 + Math.sin(t * 27) * 1.8;
    this.torchB.intensity = 29 + Math.sin(t * 9 + 1) * 3 + Math.sin(t * 31) * 2;
    const ep = this.embers.geometry.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < ep.count; i++) {
      let y = ep.getY(i) + dt * (0.18 + (i % 5) * 0.06);
      if (y > 4.8) y = 0;
      ep.setXYZ(i, ep.getX(i) + Math.sin(t + i) * dt * 0.12, y, ep.getZ(i));
    }
    ep.needsUpdate = true;

    // hacking effects
    this.scan += ((this.scanOn ? 1 : 0) - this.scan) * (1 - Math.exp(-dt * 9));
    this.flash = Math.max(0, this.flash - dt * 1.9);
    this.rings.forEach((r, i) => {
      r.material.opacity = this.scan * 0.9;
      r.material.color.copy(this.flash > 0.05 ? this.flashColor : MINT);
      r.rotation.set(Math.PI / 2 + Math.sin(t * 1.4 + i * 2) * 0.5, Math.cos(t * 1.1 + i) * 0.4, t * (2.6 - i * 1.9));
      r.scale.setScalar(0.7 + this.scan * 0.35);
    });
    const show = Math.max(this.scan, this.boy.energy * 0.28, this.flash * 0.7);
    this.glyphs.visible = show > 0.02;
    if (this.glyphs.visible) {
      const m = new THREE.Matrix4();
      const gm = this.glyphs.material as THREE.MeshBasicMaterial;
      gm.opacity = Math.min(1, show);
      gm.color.copy(this.flash > 0.05 ? this.flashColor : MINT);
      this.glyphData.forEach((g, i) => {
        g.y += dt * g.v * (0.6 + this.scan * 2.4);
        if (g.y > 3.4) g.y = 0.1;
        const s = g.s * Math.min(1, (3.4 - g.y) * 1.5, g.y * 3);
        m.compose(new THREE.Vector3(g.x, g.y, g.z), this.cam.quaternion, new THREE.Vector3(s, s, s));
        this.glyphs.setMatrixAt(i, m);
      });
      this.glyphs.instanceMatrix.needsUpdate = true;
    }
    this.waveT += dt;
    const wv = this.waveT / 0.75;
    this.wave.visible = wv < 1;
    this.wave.scale.set(0.5 + wv * 7, 0.5 + wv * 7, 1 + wv);
    this.wave.material.opacity = Math.max(0, 1 - wv);
    const col = this.flash > 0.02 ? this.flashColor : MINT;
    this.laptopLight.color.copy(col);
    this.laptopLight.intensity = 0.75 + this.scan * 1.1 + this.flash * 5 + this.boy.energy * 0.35;
    this.screenGlow.color.copy(col);

    // camera: slow drift, closer when it gets tense, a push toward the door on a win
    const calm = this.calm ? 0 : 1;
    const tense = this.boy.fear;
    const w = this.beat === "win" ? THREE.MathUtils.smoothstep(this.beatT, 0.2, 1.3) : 0;
    const enter = this.beat === "enter" ? 1 - THREE.MathUtils.smoothstep(this.beatT, 0, 0.9) : 0;
    this.shake = Math.max(0, this.shake - dt * 0.55);
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;
    this.cam.position.set(
      1.95 + Math.sin(t * 0.25) * 0.16 * calm - tense * 0.3 + w * 0.6 + sx,
      2.05 + Math.sin(t * 0.33) * 0.07 * calm - tense * 0.12 + enter * 0.5 + sy,
      5.0 - tense * 0.35 + w * 0.7 + enter * 1.6
    );
    this.cam.lookAt(-0.62 - w * 0.9, 1.28, -0.9);
    this.cam.rotateZ(Math.sin(t * 0.4) * 0.006 * calm + sx * 0.08);
  }
  private finish() {
    const d = this.done;
    this.done = null;
    d?.();
  }
  private render() {
    if (this.composer) this.composer.render();
    else this.r.render(this.scene, this.cam);
  }

  dispose() {
    this.stop();
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
      for (const x of mats) {
        (x as THREE.MeshBasicMaterial).map?.dispose();
        x.dispose();
      }
    });
    this.composer?.dispose();
    this.r.dispose();
  }
}
