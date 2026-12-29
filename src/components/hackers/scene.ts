import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { Person, SOAK, Zombie, type Kind } from "./characters";
import { Weapons, type Target } from "./effects";
import { Blood, GRADE } from "./gore";
import { glowMat, halo, lerp, mat, smoothstep, text } from "./kit";
import { loadModel, RIM, STAIN, type Model, type ModelName } from "./model";
import { buildWorld, DOOR_Z, isBoss, NEEDS, placeOf, type World } from "./worlds";

export type Region = { x: number; y: number; w: number; h: number };
const CYAN = new THREE.Color(0x39d7ff);
const RED = new THREE.Color(0xff3b2f);
const SEAT = new THREE.Vector3(0.25, 0, 0);
const POST = new THREE.Vector3(-2.3, 0, -2.45);
const LAPTOP = new THREE.Vector3(0.25, 0.98, 0.5);
const CORE: ModelName[] = ["hero", "victim", "zombie", "brute"];

export async function loadCast() {
  const got = await Promise.all(CORE.map(loadModel));
  return Object.fromEntries(CORE.map((n, i) => [n, got[i]])) as Partial<Record<ModelName, Model>>;
}

function glyphTexture() {
  return text(256, 256, (g) => {
    g.font = "bold 44px monospace";
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    "01{}()[]=:def+*%".split("").forEach((ch, i) => g.fillText(ch, (i % 4) * 64 + 32, Math.floor(i / 4) * 64 + 34));
  });
}
/** Glass screen of code that opens around him while he hacks. */
function panelTexture(lines: string[]) {
  return text(512, 320, (g) => {
    g.fillStyle = "rgba(4,26,44,.72)";
    g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "#4fe0ff";
    g.lineWidth = 5;
    g.strokeRect(4, 4, 504, 312);
    g.fillStyle = "#4fe0ff";
    g.fillRect(4, 4, 504, 34);
    g.font = "600 26px monospace";
    lines.forEach((l, i) => {
      g.fillStyle = ["#c9f6ff", "#7dffc9", "#ffd479", "#ff9ac0"][i % 4];
      g.fillText(l, 24, 82 + i * 38);
    });
  });
}

/** Moments of an attack, so the sound can follow the picture. */
export type Cue = "slash" | "bite" | "spurt" | "drop";
// the attack, in seconds: claws, teeth, falling, end
const CLAW = 0.5, TEETH = 1.2, FALL = 2.3, OVER = 3.3;
type Beat = "idle" | "win" | "caught" | "enter";
export class JailScene {
  private r: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private cam = new THREE.PerspectiveCamera(40, 1, 0.1, 90);
  private composer: EffectComposer | null = null;
  private grade = new ShaderPass(GRADE);
  private blood = new Blood();
  private mist: THREE.Sprite[] = [];
  private hurt = 0;
  private biter = -1;
  private lunge = -1;
  private marks = 0;
  private pulse = 0;
  private neck = new THREE.Vector3();
  private look = new THREE.Vector3();
  private glow!: THREE.Sprite;
  onCue: ((c: Cue) => void) | null = null;
  private boy: Person;
  private victim: Person;
  private ropes: THREE.Mesh[] = [];
  private post = new THREE.Group();
  private zombies: Zombie[] = [];
  private world: World | null = null;
  private level = 0;
  private want = 0;
  private hemi = new THREE.HemisphereLight();
  private key = new THREE.DirectionalLight();
  private lampA = new THREE.PointLight(0xffffff, 1, 13, 1.7);
  private lampB = new THREE.PointLight(0xffffff, 1, 15, 1.7);
  private laptopLight = new THREE.PointLight(0x5de0ff, 0.7, 5, 1.6);
  private doorLight = new THREE.PointLight(0x9fe8ff, 0, 10, 1.6);
  private dome: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private fx: Weapons;
  private screenGlow = glowMat(0x4fdcff, 1.5);
  private rings: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private panels: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>[] = [];
  private glyphs!: THREE.InstancedMesh;
  private glyphData: { x: number; y: number; z: number; v: number; s: number }[] = [];
  private raf = 0;
  private last = 0;
  private t = 0;
  private region: Region = { x: 0, y: 0, w: 1, h: 1 };
  private goal: Region = { x: 0, y: 0, w: 1, h: 1 };
  private size = { w: 1, h: 1 };
  private threat = 0;
  private threatNow = 0;
  private opened = 0;
  private blown = false;
  private scan = 0;
  private scanOn = false;
  private shake = 0;
  private flash = 0;
  private flashColor = CYAN;
  private beat: Beat = "idle";
  private beatT = 0;
  private aimT = 0;
  private frozen = 0;
  private done: (() => void) | null = null;
  private solved = 0;
  private shot = 0;
  private slow = 0;
  private frames = 0;
  private ratio: number;
  private gone = false;

  constructor(private canvas: HTMLCanvasElement, private models: Partial<Record<ModelName, Model>>, private lite: boolean, private calm: boolean) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: !lite, powerPreference: "high-performance" });
    this.ratio = Math.min(devicePixelRatio, lite ? 1.6 : 1.75);
    this.r.setPixelRatio(this.ratio);
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.2;
    this.r.shadowMap.enabled = true;
    this.r.shadowMap.type = THREE.PCFShadowMap;
    const S = this.scene;
    S.fog = new THREE.FogExp2(0x100d18, 0.05);
    this.dome = new THREE.Mesh(
      new THREE.SphereGeometry(70, 32, 20),
      new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: new THREE.Color() }, b: { value: new THREE.Color() } },
        vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
        fragmentShader: "uniform vec3 a, b; varying vec3 d; void main(){ float y = normalize(d).y; gl_FragColor = vec4(mix(b, a, smoothstep(-.02, .5, y)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
      })
    );
    this.dome.renderOrder = -2;
    this.key.castShadow = true;
    this.key.shadow.mapSize.setScalar(lite ? 1024 : 2048);
    this.key.shadow.bias = -0.0008;
    this.key.shadow.normalBias = 0.025;
    Object.assign(this.key.shadow.camera, { left: -5.5, right: 5.5, top: 6, bottom: -6, near: 1, far: 26 });
    this.key.target.position.set(-0.4, 0, -1.6);
    this.laptopLight.position.set(0.25, 1.05, 0.34);
    this.doorLight.position.set(-2.8, 1.6, DOOR_Z);
    S.add(this.dome, this.hemi, this.key, this.key.target, this.lampA, this.lampB, this.laptopLight, this.doorLight);

    this.fx = new Weapons(lite);
    S.add(this.fx.root, this.blood.root);
    this.boy = new Person(models.hero!, 0xc88860, 1.2, { extra: SOAK });
    this.victim = new Person(models.victim!, 0xb0744e, 1.24);
    if (lite) this.victim.rig.mesh.castShadow = false;
    S.add(this.boy.root, this.victim.root);
    this.desk();
    this.stake();
    this.hackEffects();
    // low mist that drifts over the floor
    for (let i = 0; i < (lite ? 5 : 11); i++) {
      const m = halo(0xffffff, 1, 0.07);
      m.scale.set(6.5, 1.5, 1);
      S.add(m);
      this.mist.push(m);
    }
    if (!lite) {
      // 4 samples: smooth edges, because the canvas itself cannot do that behind effects
      this.composer = new EffectComposer(this.r, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }));
      this.composer.addPass(new RenderPass(S, this.cam));
      this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(1, 1), 0.34, 0.6, 0.94));
      this.composer.addPass(new OutputPass());
      this.composer.addPass(this.grade);
    }
  }

  // ------------------------------------------------------------ things that stay in every place
  private desk() {
    const d = new THREE.Group();
    d.position.set(0.25, 0, 0);
    const wood = mat(0x8a6240, "planks"), dark = mat(0x8a94aa, undefined, { metalness: 0.55, roughness: 0.42 });
    const part = (w: number, h: number, l: number, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0) => {
      const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, l), m);
      o.position.set(x, y, z);
      o.rotation.set(rx, ry, 0);
      o.castShadow = o.receiveShadow = true;
      d.add(o);
      return o;
    };
    // crate to sit on, crate for the laptop
    part(0.52, 0.42, 0.44, wood, 0, 0.21, -0.12, 0, 0.12);
    part(0.78, 0.045, 0.46, wood, 0, 0.66, 0.5);
    for (const x of [-0.33, 0.33]) for (const z of [0.32, 0.68]) part(0.055, 0.64, 0.055, wood, x, 0.32, z);
    part(0.42, 0.018, 0.29, dark, 0, 0.695, 0.44);
    const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.15), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x2fbfe8).multiplyScalar(0.9), map: text(128, 64, (g) => {
      g.fillStyle = "#123";
      g.fillRect(0, 0, 128, 64);
      g.fillStyle = "#dff";
      for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) g.fillRect(3 + x * 10.4, 4 + y * 15, 7.5, 10);
    }), toneMapped: false }));
    keys.rotation.set(-Math.PI / 2, 0, Math.PI);
    keys.position.set(0, 0.7055, 0.42);
    d.add(keys);
    const lid = part(0.42, 0.28, 0.014, dark, 0, 0.825, 0.622, 0.32);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.25), this.screenGlow);
    scr.position.z = -0.0085;
    scr.rotation.y = Math.PI;
    lid.add(scr);
    // the Lernvo mark on the back of the screen
    const mark = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.13), new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, color: new THREE.Color(1.7, 1.7, 1.7), map: text(128, 128, (g) => {
      g.fillStyle = "#5fe4ff";
      g.font = "800 84px sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText("LA", 64, 70);
    }) }));
    mark.position.z = 0.0085;
    lid.add(mark);
    const glow = (this.glow = halo(0x4fdcff, 1.25, 0.4));
    glow.position.set(0, 0.86, 0.45);
    d.add(glow);
    this.scene.add(d);
  }
  /** The post a prisoner is tied to. Every open lock drops one rope. */
  private stake() {
    const wood = mat(0x7a5638, "planks"), rope = mat(0xd8b878, "rock", { bump: 4 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 2.3, 12), wood);
    pole.position.set(0, 1.15, -0.2);
    pole.castShadow = true;
    this.post.add(pole);
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group();
      for (let j = 0; j < 3; j++) {
        const pts = Array.from({ length: 40 }, (_, q) => {
          const a = (q / 40) * Math.PI * 2;
          return new THREE.Vector3(Math.sin(a) * [0.3, 0.27, 0.225, 0.2][i], Math.sin(a * 2 + j) * 0.007, Math.cos(a) * [0.19, 0.18, 0.17, 0.17][i] - 0.055);
        });
        const o = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 60, 0.0135, 7, true), rope);
        o.position.y = j * 0.026;
        o.castShadow = true;
        c.add(o);
      }
      c.position.y = [1.2, 1.04, 0.72, 0.3][i];
      this.post.add(c);
      this.ropes.push(c as unknown as THREE.Mesh);
    }
    this.post.position.copy(POST);
    this.post.rotation.y = 0.55;
    this.scene.add(this.post);
  }
  private hackEffects() {
    const S = this.scene;
    const soft = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false } as const;
    for (let i = 0; i < 3; i++) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72 + i * 0.2, 0.009, 6, 72, Math.PI * (1.2 + i * 0.25)), new THREE.MeshBasicMaterial({ ...soft, color: CYAN }));
      ring.position.set(0.25, 0.95, 0.15);
      S.add(ring);
      this.rings.push(ring);
    }
    const code = [["import door", "for lock in door:", "  crack(lock)", "  print('open')", ">>> 0x7F 0x3A"], ["def escape():", "  if zombies:", "    run(fast)", "  return True", ">>> trace ok"], ["keys = [3, 1, 4]", "keys.sort()", "while locked:", "  try_next(keys)", ">>> bypass 97%"]];
    [[-0.72, 1.42, 0.12, 0.62], [1.18, 1.62, -0.05, -0.5], [1.12, 1.05, 0.35, -0.72]].forEach(([x, y, z, r], i) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.46), new THREE.MeshBasicMaterial({ map: panelTexture(code[i]), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color(1.25, 1.25, 1.25) }));
      m.position.set(x, y, z);
      m.rotation.y = r;
      S.add(m);
      this.panels.push(m);
    });
    const count = this.lite ? 60 : 130;
    const gm = new THREE.MeshBasicMaterial({ ...soft, map: glyphTexture(), color: CYAN, side: THREE.DoubleSide });
    gm.onBeforeCompile = (sh) => {
      sh.vertexShader = "attribute float cell;\n" + sh.vertexShader.replace("#include <uv_vertex>", "#include <uv_vertex>\n vMapUv = (vMapUv + vec2(mod(cell,4.), floor(cell/4.))) / 4.;");
    };
    const pg = new THREE.PlaneGeometry(0.13, 0.13);
    pg.setAttribute("cell", new THREE.InstancedBufferAttribute(Float32Array.from({ length: count }, () => Math.floor(Math.random() * 16)), 1));
    this.glyphs = new THREE.InstancedMesh(pg, gm, count);
    this.glyphs.frustumCulled = false;
    // code falls in columns all around him
    for (let i = 0; i < count; i++) {
      const col = Math.floor(i / 6);
      const a = col * 2.399;
      const d = 0.95 + (col % 4) * 0.42;
      this.glyphData.push({ x: 0.25 + Math.cos(a) * d, y: (i % 6) * 0.17 + (col % 5) * 0.55, z: Math.sin(a) * d - 0.2, v: 0.8 + (col % 3) * 0.45, s: 0.75 + (i % 6) * 0.09 });
    }
    S.add(this.glyphs);
  }

  // ------------------------------------------------------------ places
  /** Builds the place for a level. The old one stays until the new one is ready. */
  async setLevel(level: number) {
    if (level === this.want) return;
    this.want = level;
    if (this.world && placeOf(level) === placeOf(this.level) && isBoss(level) === isBoss(this.level) && level === this.level) return;
    const need = NEEDS[placeOf(level)];
    try {
      const got = await Promise.all(need.map(loadModel));
      need.forEach((n, i) => (this.models[n] = got[i]));
    } catch (e) {
      console.warn("Could not load this place:", e);
      if (this.want === level) this.want = this.level;
      if (!this.world && !this.gone) this.show(1);
      return;
    }
    if (this.gone || this.want !== level) return;
    this.show(level);
  }
  private show(level: number) {
    this.drop();
    this.level = level;
    const w = (this.world = buildWorld(level, this.lite, this.models));
    this.scene.add(w.kit.root);
    this.dome.material.uniforms.a.value.set(w.sky[0]);
    this.dome.material.uniforms.b.value.set(w.sky[1]);
    (this.scene.fog as THREE.FogExp2).color.set(w.fog[0]);
    (this.scene.fog as THREE.FogExp2).density = w.fog[1];
    this.hemi.color.set(w.hemi[0]);
    this.hemi.groundColor.set(w.hemi[1]);
    this.hemi.intensity = w.hemi[2];
    this.key.color.set(w.key.c);
    this.key.intensity = w.key.i;
    this.key.position.set(...w.key.p);
    for (const [l, s] of [[this.lampA, w.a], [this.lampB, w.b]] as const) {
      l.color.set(s.c);
      l.position.set(...s.p);
    }
    this.doorLight.color.copy(w.exit.color);
    RIM.cool.value.set(w.rim[0]);
    RIM.warm.value.set(w.rim[1]);
    for (const m of this.mist) m.material.color.set(w.hemi[0]).lerp(new THREE.Color(w.a.c), 0.35);
    // who is hunting him here
    const big = w.boss;
    const list: Kind[] = [];
    if (big) list.push(big);
    const crowd = (this.lite ? 3 : 5) + (level > 40 ? 1 : 0) - (big ? 1 : 0);
    for (let i = 0; i < crowd; i++) list.push(!big && i === 2 ? "brute" : "walker");
    list.forEach((kind, i) => {
      const m = kind === "walker" ? this.models.zombie! : kind === "yeti" ? this.models.yeti! : this.models.brute!;
      const z = new Zombie(m, kind, i + level * 3, !this.lite);
      this.zombies.push(z);
      this.scene.add(z.root);
    });
    w.exit.update(0, this.solved, 0);
    this.placeZombies(true);
  }
  private drop() {
    if (this.world) {
      this.scene.remove(this.world.kit.root);
      free(this.world.kit.root);
    }
    for (const z of this.zombies) {
      this.scene.remove(z.root);
      free(z.root, true);
    }
    this.zombies = [];
    this.world = null;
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
  /** 0 = far away, 1 = right behind him */
  setThreat(v: number) {
    this.threat = v;
  }
  setSolved(n: number) {
    this.solved = n;
  }
  type() {
    this.boy.energy = Math.min(1.4, this.boy.energy + 0.5);
  }
  scanning(on: boolean) {
    this.scanOn = on;
    if (this.beat === "idle") this.boy.mood = on ? "scan" : "type";
  }
  /** Zombies stand still for this many seconds. */
  freeze(seconds: number) {
    this.frozen = seconds;
    this.fx.wave(LAPTOP, new THREE.Color(0x9fe8ff), 10, 1.1);
    this.fx.sparks.burst(LAPTOP, this.calm ? 40 : 140, new THREE.Color(0xbfeaff), 6, 0.09, 0.5);
  }
  /** A right answer: the laptop fires. */
  good() {
    this.flash = 1;
    this.flashColor = CYAN;
    this.aimT = 1.15;
    if (this.beat === "idle") this.boy.mood = "aim";
    this.kick(0.14);
    const targets: Target[] = this.zombies.map((z) => ({ at: z.root.position.clone().setY(1.2 * z.root.scale.x), hit: (p: number) => (z.hit(p), this.kick(0.12)) }));
    const m = this.world?.monster;
    if (m) targets.splice(1, 0, { at: m.aim.clone(), hit: (p) => m.hit(p * 0.8) });
    targets.sort((a, b) => b.at.z - a.at.z);
    this.fx.fire((this.solved + 3) % 4, LAPTOP, targets, this.calm);
    this.shot++;
    const rope = this.ropes[this.solved - 1];
    if (rope) this.fx.sparks.burst(rope.getWorldPosition(new THREE.Vector3()), 24, new THREE.Color(0xffd27a), 2.4, 0.06);
  }
  /** A wrong answer. If it costs a heart, the nearest zombie runs in and claws him. */
  bad(attack: boolean) {
    if (attack && this.frozen <= 0 && this.beat !== "win" && this.beat !== "caught") {
      this.biter = this.closest();
      this.lunge = this.marks = 0;
      this.zombies[this.biter]?.stand();
    }
    this.flash = 1;
    this.flashColor = RED;
    this.kick(0.3);
    this.boy.mood = "scared";
    for (let i = 0; i < 3; i++) this.fx.arc(LAPTOP, new THREE.Vector3(0.25 + (i - 1) * 0.9, 1.5, 0.3 - i * 0.3), RED, 0.4, 0.014, 0.16);
    this.fx.sparks.burst(LAPTOP, this.calm ? 14 : 50, RED, 3.4, 0.07);
    setTimeout(() => this.beat === "idle" && this.boy.mood === "scared" && (this.boy.mood = "type"), 900);
  }
  /** Ordinary zombies are the right height for his neck, so a giant boss leaves the biting to them. */
  private closest() {
    let best = 0, score = -99;
    this.zombies.forEach((z, i) => {
      const s = z.root.position.z - (z.kind === "walker" ? 0 : 50);
      if (s > score) (score = s), (best = i);
    });
    return best;
  }
  private bleed(count: number, speed: number, up = 0.55) {
    this.blood.spray(this.neck, new THREE.Vector3(0.62, up, 0.6), this.calm ? count * 0.4 : count, speed, 0.55);
  }
  private wound(c: Cue) {
    this.blood.slash(this.neck);
    this.bleed(90, 2.7);
    this.hurt = 1;
    this.kick(0.22);
    this.onCue?.(c);
  }
  /** Moves the attacker so that its teeth meet his neck. */
  private hold(z: Zombie, k: number) {
    z.root.updateWorldMatrix(true, true);
    const m = z.mouth(new THREE.Vector3());
    const p = z.root.position;
    p.x += (this.neck.x + 0.03 - m.x) * k;
    p.z += (this.neck.z + 0.01 - m.z) * k;
    p.y = THREE.MathUtils.clamp(p.y + (this.neck.y + 0.01 - m.y) * k, -0.22, 0.2);
  }
  /** One frame of an attack: a quick strike after a mistake, or the end when time runs out. */
  private attack(dt: number) {
    const z = this.zombies[this.biter];
    if (!z) return;
    const p = z.root.position, b = this.boy.root.position;
    const go = (x: number, zz: number, speed: number) => {
      const k = 1 - Math.exp(-dt * speed);
      p.x += (x - p.x) * k;
      p.z += (zz - p.z) * k;
    };
    if (this.lunge >= 0) {
      const T = (this.lunge += dt);
      if (T < 0.85) go(b.x + 0.42, b.z - 0.62, 13);
      z.root.rotation.y = -0.45;
      if (this.marks === 0 && T > 0.16) (this.marks = 1), z.swipe();
      if (this.marks === 1 && T > 0.48) {
        this.marks = 2;
        this.wound("slash");
      }
      if (T > 0.95) this.lunge = this.biter = -1;
      return;
    }
    if (this.beat !== "caught") return;
    const T = this.beatT;
    if (T < TEETH - 0.25) go(b.x + 0.36, b.z - 0.6, 12);
    z.root.rotation.y = lerp(z.root.rotation.y, T > TEETH - 0.3 ? -0.12 : -0.5, 1 - Math.exp(-dt * 9));
    if (this.marks === 0 && T > CLAW - 0.32) (this.marks = 1), z.swipe();
    if (this.marks === 1 && T > CLAW) {
      this.marks = 2;
      this.wound("slash");
    }
    if (this.marks === 2 && T > TEETH - 0.3) (this.marks = 3), (z.grab = 1);
    if (T > TEETH - 0.3) this.hold(z, smoothstep(T, TEETH - 0.3, TEETH) * (1 - Math.exp(-dt * 24)));
    if (this.marks === 3 && T > TEETH) {
      this.marks = 4;
      this.pulse = 0;
      this.hurt = 1;
      this.kick(0.26);
      this.bleed(170, 3.3, 0.8);
      this.onCue?.("bite");
    }
    if (this.marks >= 4 && T < 4.6) {
      // the blood comes with the heartbeat, weaker every time
      const left = 1 - smoothstep(T, TEETH, 4.6);
      this.pulse += dt;
      if (this.pulse > 0.36) {
        this.pulse = 0;
        this.bleed(20 + 80 * left, 1.1 + 2 * left, 0.75);
        if (T < OVER) this.onCue?.("spurt");
      } else if (Math.random() < dt * 34) this.bleed(3, 0.5, 0.1);
    }
    if (this.marks === 4 && T > FALL) {
      this.marks = 5;
      z.crouch = 1;
      this.blood.spill(b.x + 0.2, b.z + 0.1, 1.9);
      this.onCue?.("drop");
    }
    const soak = T < CLAW ? 0 : T < TEETH ? 0.07 : 0.07 + 0.3 * smoothstep(T, TEETH, 4.4);
    STAIN.value += (soak - STAIN.value) * (1 - Math.exp(-dt * 7));
  }
  private kick(n: number) {
    if (!this.calm) this.shake = Math.max(this.shake, n);
  }
  /** The gate opens, the prisoner is free and they run (or jump) out. */
  win(done: () => void) {
    this.beat = "win";
    this.beatT = 0;
    this.blown = false;
    this.done = done;
    this.boy.mood = "cheer";
  }
  caught(done: () => void) {
    this.beat = "caught";
    this.beatT = 0;
    this.done = done;
    this.threat = 1.02;
    this.frozen = 0;
    this.lunge = -1;
    this.marks = 0;
    if (this.biter < 0) this.biter = this.closest();
    for (const z of this.zombies) z.stand();
    this.boy.mood = "caught";
    this.kick(0.12);
  }
  /** Back at the laptop of a fresh place. */
  reset() {
    this.beat = "enter";
    this.beatT = 0;
    this.done = null;
    this.threat = this.threatNow = 0;
    this.opened = this.frozen = this.aimT = 0;
    this.solved = 0;
    this.scanOn = false;
    this.boy.mood = "type";
    this.boy.root.position.copy(SEAT);
    this.boy.root.rotation.set(0, 0, 0);
    this.boy.root.visible = true;
    this.victim.mood = "tied";
    this.victim.root.position.copy(POST);
    this.victim.root.rotation.set(0, 0.55, 0);
    this.victim.root.visible = true;
    this.biter = this.lunge = -1;
    this.hurt = this.marks = STAIN.value = 0;
    this.blood.clear();
    for (const z of this.zombies) z.stand(), z.release();
    this.placeZombies(true);
  }

  private placeZombies(snap = false, dt = 0.016) {
    const lead = lerp(-13.5, -1.15, Math.min(1.12, this.threatNow));
    const boss = this.world?.boss;
    this.zombies.forEach((z, i) => {
      if (i === this.biter && !snap) return;
      const lane = boss ? [0.7, -0.75, 1.5, -1.35, 0.05, 1.1][i] : [-0.45, 0.62, 1.35, -1.15, 0.1, 1.0, -0.6][i];
      const back = (boss ? [0.35, 0.8, 1.7, 2.4, 3.1, 3.8][i] : [0, 0.75, 1.6, 2.1, 2.9, 3.5, 4.1][i]) * (1 - Math.max(0, this.threatNow - 0.85) * 1.5);
      const tz = lead - back - z.push;
      const near = smoothstep(this.threatNow, 0.6, 1.05);
      const tx = lerp(lane, 0.3 + lane * 0.72, near);
      const p = z.root.position;
      if (snap) p.set(tx, 0, tz);
      else {
        p.x += (tx - p.x) * (1 - Math.exp(-dt * 4));
        p.z += (tz - p.z) * (1 - Math.exp(-dt * (z.push > 0.2 ? 9 : 5)));
      }
      z.root.rotation.y = Math.atan2(0.25 - p.x, Math.max(0.4, 0.4 - p.z)) * 0.7;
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
      } else if (this.key.castShadow) this.key.castShadow = false;
      else if (this.ratio > 0.65) this.ratio = 0.65;
      else return;
      this.resize();
    }
  }

  step(real: number) {
    const w = this.world;
    const jump = !!w?.jump;
    // slow motion at the moment he leaps
    const leapAt = 2.05;
    const slowmo = this.beat === "win" && jump && this.beatT > leapAt && this.beatT < leapAt + 0.7 && !this.calm ? 0.34 : this.beat === "caught" && this.beatT > TEETH - 0.06 && this.beatT < TEETH + 0.2 && !this.calm ? 0.32 : 1;
    const dt = real * slowmo;
    const t = (this.t += dt);
    this.beatT += dt;
    this.frozen = Math.max(0, this.frozen - real);
    this.threatNow += (this.threat - this.threatNow) * (1 - Math.exp(-dt * (this.beat === "caught" ? 5 : 2)));
    if (this.frozen <= 0 || this.beat === "caught") this.placeZombies(false, dt);
    const g = this.region;
    const goal = this.goal;
    if (Math.abs(g.x - goal.x) + Math.abs(g.y - goal.y) + Math.abs(g.w - goal.w) + Math.abs(g.h - goal.h) > 0.5) {
      const k = 1 - Math.exp(-real * 6);
      for (const key of ["x", "y", "w", "h"] as const) g[key] += (goal[key] - g[key]) * k;
      this.frame();
    }
    this.boy.fear = smoothstep(this.threatNow, 0.45, 0.95);
    if (this.aimT > 0) {
      this.aimT -= dt;
      if (this.aimT <= 0 && this.beat === "idle" && this.boy.mood === "aim") this.boy.mood = "type";
    }

    // story beats
    const b = this.boy.root, v = this.victim.root;
    if (this.beat === "win") {
      const T = this.beatT;
      this.opened = smoothstep(T, 0.45, 1.15);
      if (T > 0.42 && !this.blown && w) {
        this.blown = true;
        this.fx.blast(new THREE.Vector3(-3.1, 1.5, DOOR_Z), w.exit.color, this.calm);
        this.kick(0.35);
      }
      this.victim.mood = T < 0.9 ? "cheer" : "run";
      // the prisoner goes first
      const q = smoothstep(T, 0.95, 1.85);
      v.position.set(lerp(POST.x, -5.4, q), 0, lerp(POST.z, DOOR_Z, Math.min(1, q * 1.8)));
      if (T > 0.95) v.rotation.y = lerp(v.rotation.y, -Math.PI / 2, 0.2);
      if (jump) this.arcOut(v, this.victim);
      v.visible = v.position.x > -5.3;
      if (T > 1.35) {
        this.boy.mood = "run";
        const u = smoothstep(T, 1.35, jump ? 3.0 : 2.75);
        b.position.set(lerp(SEAT.x, jump ? -7.6 : -4.6, u), 0, lerp(0, DOOR_Z, Math.min(1, u * 1.7)) - Math.sin(Math.min(1, u * 2) * Math.PI) * 0.12);
        b.rotation.y = lerp(b.rotation.y, -Math.PI / 2, 0.2);
        if (jump) this.arcOut(b, this.boy);
      }
      if (T > (jump ? 3.0 : 2.75)) {
        b.visible = false;
        this.finish();
      }
    } else {
      this.victim.mood = "tied";
      if (this.beat === "caught") {
        const T = this.beatT;
        this.boy.mood = T < TEETH - 0.15 ? "caught" : T < FALL ? "bitten" : "limp";
        if (T > OVER) this.finish();
      } else if (this.beat === "enter" && this.beatT > 0.9) this.beat = "idle";
    }
    this.ropes.forEach((r, i) => {
      const cut = i < this.solved;
      const y = [1.2, 1.04, 0.72, 0.3][i];
      r.position.y += ((cut ? 0.03 : y) - r.position.y) * Math.min(1, dt * (cut ? 7 : 20));
      r.scale.setScalar(lerp(r.scale.x, cut ? 1.5 : 1, 0.12));
    });

    this.boy.update(t, dt);
    if (v.visible) this.victim.update(t, dt);
    const zdt = this.frozen > 0 ? 0 : dt;
    for (const z of this.zombies) z.update(this.frozen > 0 ? t - (t % 4) : t, zdt, this.beat === "caught" ? 1.7 : 1);
    this.boy.root.updateWorldMatrix(true, true);
    this.boy.rig.bone.body.localToWorld(this.neck.set(0.062, 0.425, 0.035));
    this.attack(dt);
    this.blood.update(dt);
    this.hurt = Math.max(0, this.hurt - real * 1.7);
    this.grade.uniforms.hit.value = this.calm ? 0 : this.hurt;
    this.grade.uniforms.danger.value = this.beat === "caught" ? 1 : this.boy.fear * 0.7;
    this.mist.forEach((m, i) => {
      const a = i * 2.4 + t * 0.035 * (i % 2 ? 1 : -1);
      m.position.set(Math.sin(a) * (1.4 + (i % 3)), 0.28 + Math.sin(t * 0.3 + i) * 0.07, -1.6 - i * 1.05 + Math.cos(a) * 0.7);
      m.material.opacity = 0.075 + Math.sin(t * 0.4 + i * 1.7) * 0.025;
    });
    w?.update(t, dt, this.beat === "caught" ? 1.05 : this.threatNow);
    w?.exit.update(t, this.solved, this.opened);
    this.doorLight.intensity = this.opened * (jump ? 7 : 17);

    if (w) for (const [l, s] of [[this.lampA, w.a], [this.lampB, w.b]] as const) l.intensity = s.i * (1 + (s.f ?? 0) * (Math.sin(t * 11) * 0.08 + Math.sin(t * 27) * 0.06));

    // hacking effects
    this.scan += ((this.scanOn ? 1 : 0) - this.scan) * (1 - Math.exp(-dt * 9));
    this.flash = Math.max(0, this.flash - dt * 1.6);
    const col = this.flash > 0.03 ? this.flashColor : CYAN;
    this.rings.forEach((r, i) => {
      r.material.opacity = this.scan * 0.9;
      r.material.color.copy(col);
      r.rotation.set(Math.PI / 2 + Math.sin(t * 1.4 + i * 2) * 0.5, Math.cos(t * 1.1 + i) * 0.4, t * (2.6 - i * 1.9));
      r.scale.setScalar(0.7 + this.scan * 0.4);
    });
    this.panels.forEach((p, i) => {
      const o = Math.max(this.scan, this.flash * 0.9);
      p.visible = o > 0.02;
      p.material.opacity = o * (0.85 + Math.sin(t * 40 + i) * 0.08);
      p.scale.set(0.4 + o * 0.6, Math.min(1, o * 1.6), 1);
      p.position.y = [1.42, 1.62, 1.05][i] + Math.sin(t * 1.5 + i) * 0.03;
    });
    const show = Math.max(this.scan, this.boy.energy * 0.32, this.flash * 0.85);
    this.glyphs.visible = show > 0.02;
    if (this.glyphs.visible) {
      const m = new THREE.Matrix4();
      const gm = this.glyphs.material as THREE.MeshBasicMaterial;
      gm.opacity = Math.min(1, show);
      gm.color.copy(col).multiplyScalar(1.3);
      this.glyphData.forEach((q, i) => {
        q.y -= dt * q.v * (0.6 + this.scan * 2.2);
        if (q.y < 0.05) q.y += 3.4;
        const s = q.s * Math.min(1, (3.45 - q.y) * 1.5, q.y * 3);
        m.compose(new THREE.Vector3(q.x, q.y, q.z), this.cam.quaternion, new THREE.Vector3(s, s, s));
        this.glyphs.setMatrixAt(i, m);
      });
      this.glyphs.instanceMatrix.needsUpdate = true;
    }
    this.laptopLight.color.copy(col);
    this.laptopLight.intensity = 0.42 + this.scan * 0.9 + this.flash * 2 + this.boy.energy * 0.4;
    // the glow must not hide the end of the attack
    const dim = this.beat === "caught" ? 1 - smoothstep(this.beatT, TEETH, FALL) * 0.8 : 1;
    this.laptopLight.intensity *= dim;
    this.glow.material.opacity = 0.4 * dim;
    this.screenGlow.color.copy(col).multiplyScalar(1.5);
    this.fx.update(dt, this.cam.position);

    // camera: slow drift, closer when it gets tense, then it follows them to the way out
    const calm = this.calm ? 0 : 1;
    const tense = this.boy.fear;
    const wn = this.beat === "win" ? smoothstep(this.beatT, 0.2, 1.3) : 0;
    const wj = this.beat === "win" && jump ? smoothstep(this.beatT, 1.7, 2.6) : 0;
    const enter = this.beat === "enter" ? 1 - smoothstep(this.beatT, 0, 0.9) : 0;
    this.shake = Math.max(0, this.shake - real * 0.55);
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;
    const roll = (w?.sway ?? 0) * calm;
    this.cam.position.set(
      1.35 + Math.sin(t * 0.25) * 0.12 * calm - tense * 0.2 + wn * 0.9 - wj * 1.7 + sx,
      1.72 + Math.sin(t * 0.33) * 0.05 * calm + Math.sin(t * 0.7) * roll * 0.06 + enter * 0.5 + wn * 0.25 - wj * 0.2 + sy,
      3.8 - tense * 0.25 + wn * 0.7 - wj * 2.9 + enter * 1.6
    );
    this.look.set(-0.4 - wn * 1.1 - wj * 2.3, 1.3 - wj * 0.1, -0.7);
    if (this.beat === "caught") {
      // in close for the attack, then slowly back as he falls
      const T = this.beatT;
      const c = smoothstep(T, 0.1, 1.05), out = smoothstep(T, FALL, FALL + 1.4);
      const near = new THREE.Vector3(0.78 + Math.sin(T * 0.5) * 0.12 + sx, 1.56 + out * 0.34 + sy, 1.62 + out * 0.85);
      this.cam.position.lerp(near, c);
      this.look.lerp(new THREE.Vector3(this.neck.x + 0.02, this.neck.y - 0.02 + out * 0.1, this.neck.z - 0.05), c);
    }
    this.cam.lookAt(this.look);
    this.cam.rotateZ(Math.sin(t * 0.4) * 0.006 * calm + sx * 0.08 + Math.sin(t * 0.62) * 0.035 * roll);
  }
  /** Past the door sill they are in the air. */
  private arcOut(o: THREE.Object3D, who: Person) {
    const d = -3.35 - o.position.x;
    if (d <= 0) return;
    who.mood = "leap";
    o.position.y = d * 0.75 - d * d * 0.42;
  }
  private finish() {
    const d = this.done;
    this.done = null;
    d?.();
  }
  render() {
    if (this.composer) this.composer.render();
    else this.r.render(this.scene, this.cam);
  }
  /** For tests: draw one picture without the loop. */
  still(dt: number, steps = 1) {
    this.stop();
    for (let i = 0; i < steps; i++) this.step(dt);
    this.render();
  }

  dispose() {
    this.gone = true;
    this.stop();
    this.drop();
    free(this.scene);
    for (const m of Object.values(this.models)) m?.geo.dispose();
    this.composer?.dispose();
    this.r.dispose();
  }
}

/** Gives memory back to the graphics card. */
function free(root: THREE.Object3D, keepShape = false) {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!keepShape || !(o as THREE.SkinnedMesh).isSkinnedMesh) m.geometry?.dispose?.();
    (o as THREE.SkinnedMesh).skeleton?.dispose();
    if ((o as THREE.InstancedMesh).isInstancedMesh) (o as THREE.InstancedMesh).dispose();
    const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
    for (const x of mats) {
      (x as THREE.MeshBasicMaterial).map?.dispose();
      x.dispose();
    }
  });
}
