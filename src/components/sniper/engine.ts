// Drone Sniper AR: game engine (three.js).
// The camera feed is a <video> behind a transparent WebGL canvas. The phone's motion turns
// the 3D camera, so drones stay anchored in the real room around the player.
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { Aim } from "./aim";
import { vibrate, type Sfx } from "./audio";
import { Effects } from "./effects";
import { LM, type FaceTracker } from "./faces";
import { DRONE_SPECS, glowSprite, makeDrone, makeRifle, type DroneKind, type DroneModel, type Rifle } from "./models";

export type Mode = "drones" | "friends" | "mayhem";

export const MODES: Record<Mode, { title: string; tag: string; desc: string; time: number | null; drones: boolean; faces: boolean }> = {
  drones: {
    title: "Drone Strike",
    tag: "Survival",
    desc: "Endless waves of attack drones fly into your room. Hit the glowing core for a one-shot kill.",
    time: null,
    drones: true,
    faces: false,
  },
  friends: {
    title: "Friend Tag",
    tag: "60 sec · VS",
    desc: "Point the scope at your friends. Eye shot 150, nose shot 100, headshot 75. Highest score wins.",
    time: 60,
    drones: false,
    faces: true,
  },
  mayhem: {
    title: "Mayhem",
    tag: "120 sec",
    desc: "Drones and friends at the same time. Survive the swarm and tag everyone you see.",
    time: 120,
    drones: true,
    faces: true,
  },
};

export type PopupTone = "normal" | "good" | "crit" | "gold" | "friend" | "bad";
export type Popup = { id: number; title: string; points: number; tone: PopupTone; sub?: string };
export type ShotResult = "miss" | "hit" | "crit" | "kill";
export type RadarDot = { x: number; y: number; k: DroneKind };

export type Hud = {
  score: number;
  kills: number;
  tags: number;
  wave: number;
  health: number;
  ammo: number;
  mag: number;
  reloading: boolean;
  reloadProgress: number;
  combo: number;
  mult: number;
  timeLeft: number | null;
  scoped: boolean;
  zoom: number;
  radar: RadarDot[];
  faces: number;
  onTarget: boolean;
  gyro: boolean;
};

export type Stats = {
  mode: Mode;
  score: number;
  kills: number;
  tags: number;
  shots: number;
  hits: number;
  accuracy: number;
  bestCombo: number;
  core: number;
  rotor: number;
  eye: number;
  nose: number;
  head: number;
  wave: number;
  longest: number;
  seconds: number;
  reason: "dead" | "time" | "quit";
};

export type Callbacks = {
  hud(h: Hud): void;
  popup(p: Popup): void;
  feed(text: string, tone: PopupTone): void;
  shot(r: ShotResult): void;
  damage(angleDeg: number, amount: number): void;
  banner(title: string, sub?: string): void;
  over(s: Stats): void;
};

type DroneState = "approach" | "orbit" | "dive" | "flee";
type Drone = {
  id: number;
  kind: DroneKind;
  m: DroneModel;
  hp: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  state: DroneState;
  t: number;
  orbitT: number;
  radius: number;
  ang: number;
  angSpeed: number;
  height: number;
  fireCd: number;
  burst: number;
  burstCd: number;
  diveAt: number;
  stagger: number;
  flash: number;
  charge: number;
};
type Bolt = { g: THREE.Group; vel: THREE.Vector3; life: number; dmg: number; from: THREE.Vector3 };
type Shell = { m: THREE.Mesh; vel: THREE.Vector3; spin: THREE.Vector3; life: number };
type FaceHitFx = { x: number; y: number; t: number; label: string };

const MAG = 5;
const COOLDOWN = 0.62;
const RELOAD = 1.7;
const ZOOM = 5;

const Y = new THREE.Vector3(0, 1, 0);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();

const smooth = (t: number) => t * t * (3 - 2 * t);
const band = (t: number, a: number, b: number) => THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

export class SniperEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private gunScene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(60, 1, 0.05, 500);
  private gunCam = new THREE.PerspectiveCamera(52, 1, 0.01, 10);
  private envTex: THREE.Texture;
  private fx: Effects;
  private rifle: Rifle;
  private shellGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.032, 10);
  private shellMat = new THREE.MeshStandardMaterial({ color: 0xd4a64a, metalness: 1, roughness: 0.25 });
  private overlayCtx: CanvasRenderingContext2D | null;
  private raycaster = new THREE.Raycaster();

  private raf = 0;
  private last = 0;
  private hudT = 0;
  private w = 0;
  private h = 0;
  private dpr = 1;
  private baseFov = 60;
  private zoom = 1;
  private lastVideoScale = -1;

  // game state
  phase: "playing" | "over" = "playing";
  paused = false;
  private time = 0;
  private score = 0;
  private kills = 0;
  private tags = 0;
  private health = 100;
  private ammo = MAG;
  private cooldown = 0;
  private reloadT = -1;
  private autoReload = -1;
  private combo = 0;
  private comboT = 0;
  private timeLeft: number | null;
  private stats = { shots: 0, hits: 0, bestCombo: 0, core: 0, rotor: 0, eye: 0, nose: 0, head: 0, longest: 0 };

  private wave = 0;
  private waveState: "spawning" | "fighting" | "break" = "break";
  private waveQueue: DroneKind[] = [];
  private spawnT = 0;
  private breakT = 1.2;
  private drones: Drone[] = [];
  private bolts: Bolt[] = [];
  private shells: Shell[] = [];
  private nextId = 1;
  private popupId = 1;

  // gun animation
  private scoped = false;
  private scopeT = 0;
  private recoil = 0;
  private kick = 0;
  private boltT = -1;
  private flashT = 0;
  private lag = new THREE.Vector2();
  private prevQ = new THREE.Quaternion();
  private faceFx: FaceHitFx[] = [];
  private onTarget = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private overlay: HTMLCanvasElement,
    private video: HTMLVideoElement | null,
    readonly mode: Mode,
    private cb: Callbacks,
    private faces: FaceTracker | null,
    private aim: Aim,
    private sfx: Sfx
  ) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    r.setClearColor(0x000000, 0);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.autoClear = false;
    this.renderer = r;

    const pmrem = new THREE.PMREMGenerator(r);
    this.envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    this.scene.environment = this.envTex;
    this.scene.environmentIntensity = 0.9;
    this.gunScene.environment = this.envTex;
    this.gunScene.environmentIntensity = 0.45;

    this.scene.add(new THREE.HemisphereLight(0xe6e9ff, 0x2a2238, 1.3));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(6, 12, 4);
    this.scene.add(sun);

    this.gunScene.add(new THREE.HemisphereLight(0xece8ff, 0x231c33, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(1.5, 2, 1.2);
    this.gunScene.add(key);
    const rim = new THREE.DirectionalLight(0x8b5cf6, 2.2);
    rim.position.set(-1.5, 0.6, -2);
    this.gunScene.add(rim);
    const rim2 = new THREE.DirectionalLight(0x22d3ee, 1.6);
    rim2.position.set(2, -0.5, -1);
    this.gunScene.add(rim2);

    this.rifle = makeRifle();
    this.rifle.group.scale.setScalar(0.8);
    this.gunScene.add(this.rifle.group);
    this.gunScene.add(this.gunCam);

    if (!video) this.scene.add(makeBackdrop());

    this.fx = new Effects(this.scene);
    this.overlayCtx = overlay.getContext("2d");
    this.timeLeft = MODES[mode].time;
    if (!MODES[mode].drones) this.waveState = "fighting";
    this.resize();
  }

  start() {
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.frame);
    const m = MODES[this.mode];
    if (!m.drones) this.cb.banner("FRIEND TAG", "Aim at faces · eyes score the most");
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.fx.dispose();
    for (const d of this.drones) this.scene.remove(d.m.group);
    this.scene.traverse((o) => disposeObject(o));
    this.gunScene.traverse((o) => disposeObject(o));
    this.envTex.dispose();
    this.shellGeo.dispose();
    this.shellMat.dispose();
    this.renderer.dispose();
    if (this.video) this.video.style.transform = "";
  }

  // ---------- input ----------

  fire() {
    if (this.phase !== "playing" || this.paused) return;
    if (this.reloadT >= 0 || this.cooldown > 0) return;
    if (this.ammo <= 0) {
      this.sfx.empty();
      this.reload();
      return;
    }
    this.ammo--;
    this.stats.shots++;
    this.cooldown = COOLDOWN;
    this.recoil = 1;
    this.kick = 1;
    this.flashT = 0.055;
    this.sfx.shot();
    vibrate(35);
    if (this.ammo > 0) {
      this.boltT = 0;
      this.sfx.bolt();
    } else {
      this.autoReload = 0.55;
    }

    const origin = this.camera.position;
    const dir = _v1.set(0, 0, -1).applyQuaternion(this.camera.quaternion).clone();
    this.raycaster.set(origin, dir);
    const ray = this.raycaster.ray;
    const muzzle =
      this.scopeT > 0.5
        ? origin.clone().addScaledVector(dir, 0.4).add(_v2.set(0, -0.05, 0).applyQuaternion(this.camera.quaternion))
        : new THREE.Vector3(0.16, -0.14, -0.9).applyQuaternion(this.camera.quaternion).add(origin);

    // Find the nearest thing on the line of fire
    const assist = this.scopeT > 0.5 ? 1 : 1.25;
    type Hit = { t: number; drone?: Drone; zone?: "core" | "rotor" | "body"; bolt?: Bolt };
    let best: Hit | null = null;
    for (const b of this.bolts) {
      const t = _v2.copy(b.g.position).sub(origin).dot(dir);
      if (t > 0 && ray.distanceToPoint(b.g.position) < 0.45 && (!best || t < best.t)) best = { t, bolt: b };
    }
    for (const d of this.drones) {
      const s = DRONE_SPECS[d.kind].scale;
      const t = _v2.copy(d.pos).sub(origin).dot(dir);
      if (t <= 0 || (best && t > best.t)) continue;
      const dc = ray.distanceToPoint(d.pos);
      if (dc > 0.95 * s * assist) continue;
      const coreW = d.m.core.getWorldPosition(_v2);
      let zone: "core" | "rotor" | "body" | null = null;
      if (ray.distanceToPoint(coreW) < 0.14 * s * assist) zone = "core";
      else {
        for (const r of d.m.rotors) {
          if (ray.distanceToPoint(r.getWorldPosition(_v2)) < 0.27 * s * assist) {
            zone = "rotor";
            break;
          }
        }
        if (!zone && dc < 0.5 * s * assist) zone = "body";
      }
      if (zone) best = { t, drone: d, zone };
    }

    let end: THREE.Vector3;
    if (best?.drone && best.zone) {
      end = ray.at(best.t, new THREE.Vector3());
      this.hitDrone(best.drone, best.zone, best.t, end);
    } else if (best?.bolt) {
      end = best.bolt.g.position.clone();
      this.removeBolt(best.bolt);
      this.fx.sparks(end, 0xff4d6d, 26, 5);
      this.registerHit();
      this.award("INTERCEPT", 25, "good");
      this.sfx.hit();
      this.cb.shot("hit");
    } else {
      end = ray.at(90, new THREE.Vector3());
      const face = MODES[this.mode].faces ? this.checkFaces() : null;
      if (face) {
        this.registerHit();
        this.tags++;
        const pts = Math.round(face.points * this.mult());
        this.score += pts;
        this.stats[face.zone]++;
        this.cb.popup({ id: this.popupId++, title: face.title, points: pts, tone: "friend", sub: this.comboSub() });
        this.cb.feed(`Friend tagged · ${face.title.toLowerCase()}`, "friend");
        this.faceFx.push({ x: face.x, y: face.y, t: 0, label: face.title });
        this.sfx.crit();
        vibrate([15, 30, 15]);
        this.cb.shot(face.zone === "head" ? "hit" : "crit");
      } else {
        this.combo = 0;
        this.cb.shot("miss");
      }
    }
    this.fx.tracer(muzzle, end);
  }

  toggleScope(force?: boolean) {
    if (this.phase !== "playing") return;
    const next = force ?? !this.scoped;
    if (next === this.scoped) return;
    if (next && this.reloadT >= 0) return;
    this.scoped = next;
    this.sfx.scope();
    this.emitHud();
  }

  reload() {
    if (this.phase !== "playing" || this.reloadT >= 0 || this.ammo === MAG) return;
    this.reloadT = 0;
    this.scoped = false;
    this.sfx.reload();
    this.emitHud();
  }

  get isScoped() {
    return this.scoped;
  }

  setPaused(p: boolean) {
    this.paused = p;
    this.last = performance.now();
  }

  quit() {
    if (this.phase === "playing") this.end("quit");
  }

  // ---------- loop ----------

  private frame = (now: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.resize();
    if (!this.paused) this.step(dt, now);
    this.render();
  };

  private resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h || (w === this.w && h === this.h)) return;
    this.w = w;
    this.h = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = this.gunCam.aspect = w / h;
    this.baseFov = w < h ? 64 : 46;
    this.gunCam.fov = w < h ? 62 : 46;
    this.gunCam.updateProjectionMatrix();
    this.overlay.width = Math.round(w * this.dpr);
    this.overlay.height = Math.round(h * this.dpr);
    this.applyFov();
  }

  private applyFov() {
    const half = THREE.MathUtils.degToRad(this.baseFov / 2);
    this.camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(half) / this.zoom));
    this.camera.updateProjectionMatrix();
    if (this.video && Math.abs(this.zoom - this.lastVideoScale) > 0.001) {
      this.video.style.transform = this.zoom > 1.001 ? `scale(${this.zoom.toFixed(3)})` : "";
      this.lastVideoScale = this.zoom;
    }
  }

  private step(dt: number, now: number) {
    this.time += dt;
    const playing = this.phase === "playing";

    // Aim + scope + recoil
    this.prevQ.copy(this.camera.quaternion);
    this.aim.update(this.camera, dt);
    const sway = 0.0032 * smooth(this.scopeT);
    this.camera.rotateY(Math.sin(this.time * 0.83) * sway);
    this.camera.rotateX(Math.sin(this.time * 1.31) * sway * 0.8 + this.kick * (this.scopeT > 0.5 ? 0.035 : 0.02));
    this.kick *= Math.exp(-dt * 10);

    const target = this.scoped ? 1 : 0;
    this.scopeT = THREE.MathUtils.clamp(this.scopeT + (target > this.scopeT ? dt : -dt) / 0.16, 0, 1);
    const zoom = THREE.MathUtils.lerp(1, ZOOM, smooth(this.scopeT));
    if (Math.abs(zoom - this.zoom) > 0.0005) {
      this.zoom = zoom;
      this.applyFov();
    }

    if (this.faces && this.video) this.faces.update(this.video, now);

    if (playing) {
      if (this.timeLeft !== null) {
        this.timeLeft -= dt;
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.end("time");
        }
      }
      if (this.combo > 0) {
        this.comboT -= dt;
        if (this.comboT <= 0) this.combo = 0;
      }
      if (this.cooldown > 0) this.cooldown -= dt;
      if (this.autoReload >= 0) {
        this.autoReload -= dt;
        if (this.autoReload < 0) this.reload();
      }
      if (this.reloadT >= 0) {
        this.reloadT += dt;
        if (this.reloadT >= RELOAD) {
          this.reloadT = -1;
          this.ammo = MAG;
        }
      }
      if (MODES[this.mode].drones) this.updateWaves(dt);
    }

    this.updateDrones(dt);
    this.updateBolts(dt);
    this.fx.update(dt, this.camera);
    this.updateGun(dt);
    this.updateShells(dt);
    this.drawOverlay(dt);

    this.hudT += dt;
    if (this.hudT > 0.1) {
      this.hudT = 0;
      this.emitHud();
    }
  }

  private render() {
    const r = this.renderer;
    r.clear();
    r.render(this.scene, this.camera);
    if (this.rifle.group.visible) {
      r.clearDepth();
      r.render(this.gunScene, this.gunCam);
    }
  }

  // ---------- waves & drones ----------

  private updateWaves(dt: number) {
    if (this.waveState === "break") {
      this.breakT -= dt;
      if (this.breakT <= 0) this.startWave(this.wave + 1);
      return;
    }
    if (this.waveState === "spawning") {
      this.spawnT -= dt;
      const cap = 5 + Math.floor(this.wave / 2);
      if (this.spawnT <= 0 && this.drones.length < cap) {
        const k = this.waveQueue.shift();
        if (k) this.spawn(k);
        this.spawnT = Math.max(0.5, 1.7 - this.wave * 0.09);
      }
      if (!this.waveQueue.length) this.waveState = "fighting";
      return;
    }
    if (this.drones.length === 0) {
      this.waveState = "break";
      this.breakT = 3.2;
      const heal = Math.min(15, 100 - this.health);
      this.health += heal;
      if (this.wave > 0) this.cb.banner(`WAVE ${this.wave} CLEARED`, heal > 0 ? `+${heal} health` : "Perfect defence");
    }
  }

  private startWave(n: number) {
    this.wave = n;
    const q: DroneKind[] = [];
    const count = Math.min(26, 3 + n * 2);
    for (let i = 0; i < count; i++) {
      const r = Math.random();
      if (n >= 3 && r < 0.12 + n * 0.012) q.push("heavy");
      else if (n >= 2 && r < 0.55) q.push("striker");
      else q.push("scout");
    }
    if (n >= 2 && Math.random() < 0.4) q.splice(Math.floor(Math.random() * q.length), 0, "gold");
    this.waveQueue = q;
    this.waveState = "spawning";
    this.spawnT = 0.6;
    this.sfx.wave();
    const sub = n === 1 ? "Look around · drones incoming" : n % 5 === 0 ? "Heavy squadron inbound" : `${count} drones`;
    this.cb.banner(`WAVE ${n}`, sub);
  }

  private cameraYaw() {
    const f = _v2.set(0, 0, -1).applyQuaternion(this.camera.quaternion);
    return Math.atan2(-f.x, -f.z);
  }

  private orbitPoint(ang: number, r: number, h: number, out: THREE.Vector3) {
    return out.set(-Math.sin(ang) * r, h, -Math.cos(ang) * r);
  }

  private spawn(kind: DroneKind) {
    const m = makeDrone(kind);
    const spread = this.wave <= 2 ? 1.0 : Math.PI;
    const yaw = this.cameraYaw() + rand(-spread, spread);
    const r = rand(38, 56);
    const pos = this.orbitPoint(yaw, r, rand(2, 11), new THREE.Vector3());
    const radius =
      kind === "scout" ? rand(8, 13) : kind === "striker" ? rand(12, 19) : kind === "heavy" ? rand(16, 24) : rand(14, 22);
    const d: Drone = {
      id: this.nextId++,
      kind,
      m,
      hp: DRONE_SPECS[kind].hp,
      pos,
      vel: new THREE.Vector3(),
      state: "approach",
      t: 0,
      orbitT: 0,
      radius,
      ang: yaw + rand(-0.3, 0.3),
      angSpeed: (Math.random() < 0.5 ? -1 : 1) * rand(0.1, 0.26) * (kind === "gold" ? 2.4 : 1),
      height: kind === "heavy" ? rand(3, 8) : rand(0.3, 5.5),
      fireCd: rand(2.2, 4),
      burst: 0,
      burstCd: 0,
      diveAt: rand(5, 11),
      stagger: 0,
      flash: 0,
      charge: 0,
    };
    m.group.position.copy(pos);
    this.scene.add(m.group);
    this.drones.push(d);
  }

  private updateDrones(dt: number) {
    const speedUp = 1 + this.wave * 0.04;
    for (let i = this.drones.length - 1; i >= 0; i--) {
      const d = this.drones[i];
      const spec = DRONE_SPECS[d.kind];
      d.t += dt;
      let speed = spec.speed * speedUp;
      const target = _v1;
      const playing = this.phase === "playing";

      if (d.state === "approach") {
        this.orbitPoint(d.ang, d.radius, d.height, target);
        if (d.pos.distanceTo(target) < 2.5) d.state = "orbit";
      } else if (d.state === "orbit") {
        d.ang += d.angSpeed * dt;
        d.orbitT += dt;
        this.orbitPoint(d.ang, d.radius, d.height + Math.sin(d.t * 1.3 + d.id) * 0.8, target);
        if (playing) {
          if (d.kind === "scout" && d.orbitT > d.diveAt) {
            d.state = "dive";
            this.sfx.charge();
          } else if (d.kind === "gold" && d.orbitT > 9) {
            d.state = "flee";
          } else if (d.kind === "striker" || d.kind === "heavy") {
            this.droneWeapons(d, dt);
          }
        }
      } else if (d.state === "dive") {
        target.set(0, -0.2, 0);
        speed *= 2.1;
        if (d.pos.length() < 1.7) {
          this.fx.explode(d.pos.clone(), spec.accent, spec.shell, spec.scale);
          this.sfx.explosion(3);
          this.damage(d.pos, 14);
          this.cb.feed(`${spec.name} drone rammed you`, "bad");
          this.removeDrone(i);
          continue;
        }
      } else {
        target.copy(d.pos).setY(0).normalize().multiplyScalar(d.pos.length() + 25).setY(d.pos.y + 6);
        speed *= 1.5;
        if (d.pos.length() > 75) {
          this.cb.feed("Golden drone escaped", "bad");
          this.removeDrone(i);
          continue;
        }
      }

      const desired = _v2.copy(target).sub(d.pos);
      const dist = desired.length();
      if (dist > 0.001) desired.multiplyScalar(Math.min(speed, dist * 1.6) / dist);
      if (d.stagger > 0) {
        d.stagger -= dt;
        desired.multiplyScalar(0.3).add(_v1.set(Math.sin(d.t * 9), -1.5, Math.cos(d.t * 7)));
      }
      d.vel.lerp(desired, 1 - Math.exp(-dt * 2.4));
      d.pos.addScaledVector(d.vel, dt);
      const g = d.m.group;
      g.position.copy(d.pos);

      // Face the player (weak point visible); golden drone faces where it flies
      if (d.kind === "gold" && d.vel.lengthSq() > 0.5) g.lookAt(_v1.copy(d.pos).add(d.vel));
      else g.lookAt(this.camera.position);

      // Bank into turns
      _q.copy(g.quaternion).invert();
      const local = _v1.copy(d.vel).applyQuaternion(_q);
      const b = d.m.body;
      b.rotation.z = THREE.MathUtils.lerp(b.rotation.z, -local.x * 0.07 + Math.sin(d.t * 25) * 0.35 * Math.max(0, d.stagger), 0.15);
      b.rotation.x = THREE.MathUtils.lerp(b.rotation.x, local.z * 0.035, 0.15);
      b.position.y = Math.sin(d.t * 2.2 + d.id) * 0.04;

      d.m.rotors.forEach((r, k) => (r.rotation.y += dt * (48 + k * 4) * (k % 2 ? 1 : -1)));
      const pulse = 1 + Math.sin(d.t * 6) * 0.1 + d.charge * 1.6;
      d.m.coreGlow.scale.setScalar(0.45 * pulse);
      d.m.lensMat.emissiveIntensity = 3 + d.charge * 6;
      if (d.flash > 0) {
        d.flash = Math.max(0, d.flash - dt * 5);
        d.m.shellMat.emissiveIntensity = d.flash * 1.5;
      }
    }
  }

  private droneWeapons(d: Drone, dt: number) {
    if (d.pos.length() > 32) return;
    if (d.burst > 0) {
      d.burstCd -= dt;
      if (d.burstCd <= 0) {
        this.fireBolt(d);
        d.burst--;
        d.burstCd = 0.2;
        if (!d.burst) d.charge = 0;
      }
      return;
    }
    d.fireCd -= dt;
    d.charge = d.fireCd < 0.7 ? 1 - Math.max(0, d.fireCd) / 0.7 : 0;
    if (d.fireCd <= 0) {
      d.burst = d.kind === "heavy" ? 3 : 1;
      d.burstCd = 0;
      d.fireCd = (d.kind === "heavy" ? rand(4, 5.5) : rand(3, 4.6)) / (1 + this.wave * 0.05);
    }
  }

  private fireBolt(d: Drone) {
    const from = d.m.core.getWorldPosition(new THREE.Vector3());
    const aimAt = _v1.randomDirection().multiplyScalar(rand(0, 1.5)).add(this.camera.position);
    const dir = aimAt.sub(from).normalize();
    const color = d.kind === "heavy" ? 0xff8a1f : 0xff2d55;
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.045, 0.55, 4, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending })
    );
    core.quaternion.setFromUnitVectors(Y, dir);
    g.add(core);
    const halo = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.11, 0.6, 4, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    halo.quaternion.copy(core.quaternion);
    g.add(halo);
    g.add(glowSprite(color, 0.9, 0.9));
    g.position.copy(from);
    this.scene.add(g);
    this.bolts.push({ g, vel: dir.multiplyScalar(d.kind === "heavy" ? 13 : 16), life: 0, dmg: d.kind === "heavy" ? 10 : 8, from });
    if (from.length() < 26) this.sfx.laser();
  }

  private updateBolts(dt: number) {
    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.life += dt;
      const prev = _v1.copy(b.g.position);
      b.g.position.addScaledVector(b.vel, dt);
      // Closest approach of this frame's segment to the player
      const seg = _v2.copy(b.g.position).sub(prev);
      const t = THREE.MathUtils.clamp(-prev.dot(seg) / Math.max(1e-6, seg.lengthSq()), 0, 1);
      const closest = prev.addScaledVector(seg, t);
      if (this.phase === "playing" && closest.length() < 0.8) {
        this.damage(b.from, b.dmg);
        this.removeBolt(b);
        continue;
      }
      if (b.life > 5) this.removeBolt(b);
    }
  }

  private removeBolt(b: Bolt) {
    this.scene.remove(b.g);
    b.g.traverse((o) => disposeObject(o));
    this.bolts.splice(this.bolts.indexOf(b), 1);
  }

  private removeDrone(i: number) {
    const d = this.drones[i];
    this.scene.remove(d.m.group);
    d.m.group.traverse((o) => disposeObject(o));
    this.drones.splice(i, 1);
  }

  private hitDrone(d: Drone, zone: "core" | "rotor" | "body", dist: number, point: THREE.Vector3) {
    const spec = DRONE_SPECS[d.kind];
    this.registerHit();
    d.hp -= zone === "core" ? 99 : zone === "rotor" ? 2 : 1;
    d.flash = 1;
    this.fx.sparks(point, zone === "core" ? spec.accent : 0xffd27a, 22, 4);
    if (d.hp > 0) {
      if (zone === "rotor") d.stagger = 1.3;
      this.score += 10;
      this.sfx.hit();
      this.cb.popup({ id: this.popupId++, title: zone === "rotor" ? "ROTOR HIT" : "ARMOR HIT", points: 10, tone: "normal", sub: `${d.hp} HP left` });
      this.cb.shot("hit");
      return;
    }
    const zoneMult = zone === "core" ? 2 : zone === "rotor" ? 1.5 : 1;
    const long = dist >= 28 ? 75 : 0;
    const pts = Math.round(spec.points * zoneMult * this.mult()) + long;
    this.score += pts;
    this.kills++;
    if (zone === "core") this.stats.core++;
    if (zone === "rotor") this.stats.rotor++;
    this.stats.longest = Math.max(this.stats.longest, Math.round(dist));
    const title = d.kind === "gold" ? "GOLDEN DRONE" : zone === "core" ? "CORE SHOT" : zone === "rotor" ? "ROTOR SHOT" : "DRONE DOWN";
    const parts = [this.comboSub(), long ? `LONG SHOT ${Math.round(dist)}m` : ""].filter(Boolean);
    this.cb.popup({
      id: this.popupId++,
      title,
      points: pts,
      tone: d.kind === "gold" ? "gold" : zone === "core" ? "crit" : "good",
      sub: parts.join(" · ") || undefined,
    });
    this.cb.feed(`${spec.name} drone · ${zone} shot · ${Math.round(dist)}m`, zone === "core" ? "crit" : "good");
    this.fx.explode(d.pos.clone(), spec.accent, spec.shell, spec.scale);
    this.sfx.explosion(dist);
    vibrate([20, 30, 60]);
    this.cb.shot("kill");
    this.removeDrone(this.drones.indexOf(d));
  }

  private registerHit() {
    this.stats.hits++;
    this.combo++;
    this.comboT = 4.5;
    this.stats.bestCombo = Math.max(this.stats.bestCombo, this.combo);
  }

  private mult() {
    return 1 + 0.25 * Math.min(Math.max(0, this.combo - 1), 8);
  }

  private comboSub() {
    return this.combo > 1 ? `${this.combo} STREAK ×${this.mult().toFixed(2)}` : "";
  }

  private award(title: string, pts: number, tone: PopupTone) {
    this.score += pts;
    this.cb.popup({ id: this.popupId++, title, points: pts, tone });
  }

  private damage(from: THREE.Vector3, amount: number) {
    if (this.phase !== "playing") return;
    this.health = Math.max(0, this.health - amount);
    _q.copy(this.camera.quaternion).invert();
    const local = _v1.copy(from).sub(this.camera.position).applyQuaternion(_q);
    const angle = THREE.MathUtils.radToDeg(Math.atan2(local.x, -local.z));
    this.cb.damage(angle, amount);
    this.sfx.hurt();
    vibrate(120);
    this.combo = 0;
    if (this.health <= 0) this.end("dead");
  }

  // ---------- friend tag ----------

  private faceToScreen(p: { x: number; y: number }) {
    const v = this.video!;
    const cover = Math.max(this.w / v.videoWidth, this.h / v.videoHeight) * this.zoom;
    return { x: this.w / 2 + (p.x * v.videoWidth - v.videoWidth / 2) * cover, y: this.h / 2 + (p.y * v.videoHeight - v.videoHeight / 2) * cover };
  }

  private faceGeometry(face: { x: number; y: number }[]) {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const p of face) {
      const s = this.faceToScreen(p);
      if (s.x < minX) minX = s.x;
      if (s.x > maxX) maxX = s.x;
      if (s.y < minY) minY = s.y;
      if (s.y > maxY) maxY = s.y;
    }
    const fw = maxX - minX;
    const fh = maxY - minY;
    const pick = (i: number, a: number, b: number) =>
      face[i] ? this.faceToScreen(face[i]) : (() => {
        const p = this.faceToScreen(face[a]);
        const q = this.faceToScreen(face[b]);
        return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      })();
    return {
      minX, minY, maxX, maxY, fw, fh,
      eyes: [pick(LM.rightIris, LM.rightEyeOuter, LM.rightEyeInner), pick(LM.leftIris, LM.leftEyeInner, LM.leftEyeOuter)],
      nose: this.faceToScreen(face[LM.noseTip]),
      head: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 - fh * 0.1, rx: fw * 0.6, ry: fh * 0.7 },
    };
  }

  private checkFaces() {
    if (!this.faces || !this.video || !this.video.videoWidth) return null;
    const cx = this.w / 2;
    const cy = this.h / 2;
    let found: { zone: "eye" | "nose" | "head"; title: string; points: number; x: number; y: number; rank: number } | null = null;
    for (const f of this.faces.faces) {
      if (f.length < 300) continue;
      const g = this.faceGeometry(f);
      const eyeR = Math.max(g.fw * 0.08, 11);
      for (const e of g.eyes) {
        if (Math.hypot(e.x - cx, e.y - cy) < eyeR && (!found || found.rank < 3)) found = { zone: "eye", title: "EYE SHOT", points: 150, x: e.x, y: e.y, rank: 3 };
      }
      if (Math.hypot(g.nose.x - cx, g.nose.y - cy) < Math.max(g.fw * 0.09, 11) && (!found || found.rank < 2))
        found = { zone: "nose", title: "NOSE SHOT", points: 100, x: g.nose.x, y: g.nose.y, rank: 2 };
      const nx = (cx - g.head.x) / g.head.rx;
      const ny = (cy - g.head.y) / g.head.ry;
      if (nx * nx + ny * ny <= 1 && !found) found = { zone: "head", title: "HEADSHOT", points: 75, x: cx, y: cy, rank: 1 };
    }
    return found;
  }

  private drawOverlay(dt: number) {
    const ctx = this.overlayCtx;
    if (!ctx) return;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.w, this.h);
    this.onTarget = false;
    if (!MODES[this.mode].faces || !this.faces || !this.video?.videoWidth) return;
    const cx = this.w / 2;
    const cy = this.h / 2;
    ctx.lineCap = "round";
    for (const f of this.faces.faces) {
      if (f.length < 300) continue;
      const g = this.faceGeometry(f);
      const nx = (cx - g.head.x) / g.head.rx;
      const ny = (cy - g.head.y) / g.head.ry;
      const locked = nx * nx + ny * ny <= 1;
      if (locked) this.onTarget = true;
      const color = locked ? "#ff3b5c" : "#a78bfa";
      const pad = g.fw * 0.18;
      const x0 = g.minX - pad, y0 = g.minY - pad * 1.6, x1 = g.maxX + pad, y1 = g.maxY + pad * 0.6;
      const L = Math.min(x1 - x0, y1 - y0) * 0.22;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.shadowColor = color;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      for (const [x, y, dx, dy] of [
        [x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1],
      ] as const) {
        ctx.moveTo(x + dx * L, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * L);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.font = "700 11px system-ui, sans-serif";
      ctx.fillStyle = color;
      ctx.textAlign = "left";
      ctx.fillText(locked ? "◉ TARGET LOCKED" : "FRIEND", x0, y0 - 8);
      if (locked || this.scopeT > 0.5) {
        ctx.globalAlpha = 0.9;
        for (const p of [...g.eyes, g.nose]) {
          const r = Math.max(4, g.fw * 0.025);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y - r);
          ctx.lineTo(p.x + r, p.y);
          ctx.lineTo(p.x, p.y + r);
          ctx.lineTo(p.x - r, p.y);
          ctx.closePath();
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
    // Hit rings
    for (let i = this.faceFx.length - 1; i >= 0; i--) {
      const h = this.faceFx[i];
      h.t += dt;
      const k = h.t / 0.7;
      if (k >= 1) {
        this.faceFx.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = 1 - k;
      ctx.strokeStyle = "#f0abfc";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(h.x, h.y, 8 + k * 60, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#ffffff";
      ctx.beginPath();
      const s = 10 + k * 8;
      ctx.moveTo(h.x - s, h.y - s);
      ctx.lineTo(h.x - s / 2, h.y - s / 2);
      ctx.moveTo(h.x + s, h.y - s);
      ctx.lineTo(h.x + s / 2, h.y - s / 2);
      ctx.moveTo(h.x - s, h.y + s);
      ctx.lineTo(h.x - s / 2, h.y + s / 2);
      ctx.moveTo(h.x + s, h.y + s);
      ctx.lineTo(h.x + s / 2, h.y + s / 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  }

  // ---------- rifle animation ----------

  private updateGun(dt: number) {
    const R = this.rifle;
    const g = R.group;
    const portrait = this.w < this.h;

    // Inertia: the gun lags slightly behind fast turns
    _q.copy(this.prevQ).invert().multiply(this.camera.quaternion);
    _e.setFromQuaternion(_q, "YXZ");
    const k = 1 - Math.exp(-dt * 8);
    this.lag.x = THREE.MathUtils.lerp(this.lag.x, THREE.MathUtils.clamp(-_e.y * 3, -0.08, 0.08), k);
    this.lag.y = THREE.MathUtils.lerp(this.lag.y, THREE.MathUtils.clamp(-_e.x * 3, -0.08, 0.08), k);

    this.recoil *= Math.exp(-dt * 9);
    if (this.flashT > 0) this.flashT -= dt;

    // Bolt cycle
    let lift = 0;
    let back = 0;
    if (this.boltT >= 0) {
      this.boltT += dt;
      const t = this.boltT;
      lift = smooth(band(t, 0.14, 0.22)) * (1 - smooth(band(t, 0.48, 0.56)));
      back = smooth(band(t, 0.22, 0.32)) * (1 - smooth(band(t, 0.36, 0.46)));
      if (t > 0.3 && t - dt <= 0.3) this.ejectShell();
      if (t > 0.6) this.boltT = -1;
    }
    R.bolt.rotation.z = lift * 1.1;
    R.bolt.position.z = 0.1 + back * 0.08;

    // Reload: tilt, mag out, mag in
    let tilt = 0;
    let dip = 0;
    R.mag.position.y = -0.085;
    R.mag.visible = true;
    if (this.reloadT >= 0) {
      const t = this.reloadT / RELOAD;
      const hump = Math.sin(Math.PI * Math.min(1, t)) ;
      tilt = hump * 0.55;
      dip = hump * 0.07;
      const out = smooth(band(t, 0.1, 0.3));
      const inn = smooth(band(t, 0.5, 0.72));
      R.mag.position.y = -0.085 - (out - inn) * 0.35;
      R.mag.visible = out - inn < 0.95;
    }

    const s = smooth(this.scopeT);
    const base = portrait ? _v1.set(0.15, -0.21, -0.66) : _v1.set(0.22, -0.19, -0.6);
    const ads = _v2.set(0, -0.098, -0.2);
    g.position.lerpVectors(base, ads, s);
    g.position.x += this.lag.x + Math.sin(this.time * 1.6) * 0.003 * (1 - s);
    g.position.y += this.lag.y + Math.cos(this.time * 1.1) * 0.004 * (1 - s) - dip;
    g.position.z += this.recoil * 0.11;
    g.rotation.set(this.recoil * 0.13 + this.lag.y * 0.6, (portrait ? 0.05 : 0.07) * (1 - s) + this.lag.x * 0.6, tilt);
    g.visible = this.scopeT < 0.7;

    const fm = R.flash.material;
    fm.opacity = this.flashT > 0 ? 1 : 0;
    if (this.flashT > 0) {
      R.flash.scale.setScalar(rand(0.28, 0.42));
      fm.rotation = Math.random() * Math.PI;
    }
    R.flashLight.intensity = this.flashT > 0 ? 4 : 0;
  }

  private ejectShell() {
    const m = new THREE.Mesh(this.shellGeo, this.shellMat);
    const p = this.rifle.bolt.getWorldPosition(new THREE.Vector3());
    m.position.copy(p);
    m.rotation.z = Math.PI / 2;
    this.gunScene.add(m);
    this.shells.push({
      m,
      vel: new THREE.Vector3(rand(0.6, 1), rand(0.9, 1.3), rand(0, 0.3)),
      spin: new THREE.Vector3(rand(5, 15), rand(5, 15), rand(5, 15)),
      life: 0,
    });
  }

  private updateShells(dt: number) {
    for (let i = this.shells.length - 1; i >= 0; i--) {
      const s = this.shells[i];
      s.life += dt;
      s.vel.y -= 4.5 * dt;
      s.m.position.addScaledVector(s.vel, dt);
      s.m.rotation.x += s.spin.x * dt;
      s.m.rotation.y += s.spin.y * dt;
      if (s.life > 1) {
        this.gunScene.remove(s.m);
        this.shells.splice(i, 1);
      }
    }
  }

  // ---------- HUD & end ----------

  private emitHud() {
    const yaw = this.cameraYaw();
    const rx = Math.cos(yaw), rz = -Math.sin(yaw);
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    const radar: RadarDot[] = this.drones.map((d) => ({
      x: THREE.MathUtils.clamp((d.pos.x * rx + d.pos.z * rz) / 45, -1, 1),
      y: THREE.MathUtils.clamp((d.pos.x * fx + d.pos.z * fz) / 45, -1, 1),
      k: d.kind,
    }));
    this.cb.hud({
      score: this.score,
      kills: this.kills,
      tags: this.tags,
      wave: this.wave,
      health: this.health,
      ammo: this.ammo,
      mag: MAG,
      reloading: this.reloadT >= 0,
      reloadProgress: this.reloadT >= 0 ? this.reloadT / RELOAD : 0,
      combo: this.combo,
      mult: this.mult(),
      timeLeft: this.timeLeft === null ? null : Math.ceil(this.timeLeft),
      scoped: this.scoped,
      zoom: ZOOM,
      radar,
      faces: this.faces?.faces.length ?? 0,
      onTarget: this.onTarget,
      gyro: this.aim.gyro,
    });
  }

  private end(reason: Stats["reason"]) {
    if (this.phase === "over") return;
    this.phase = "over";
    this.scoped = false;
    this.emitHud();
    const s = this.stats;
    this.cb.over({
      mode: this.mode,
      score: this.score,
      kills: this.kills,
      tags: this.tags,
      shots: s.shots,
      hits: s.hits,
      accuracy: s.shots ? Math.round((s.hits / s.shots) * 100) : 0,
      bestCombo: s.bestCombo,
      core: s.core,
      rotor: s.rotor,
      eye: s.eye,
      nose: s.nose,
      head: s.head,
      wave: this.wave,
      longest: s.longest,
      seconds: Math.round(this.time),
      reason,
    });
  }
}

// ---------- helpers ----------

function disposeObject(o: THREE.Object3D) {
  const m = o as THREE.Mesh;
  if (m.geometry && !(m as unknown as THREE.Sprite).isSprite) m.geometry.dispose();
  const mat = m.material as THREE.Material | THREE.Material[] | undefined;
  if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
  else mat?.dispose();
}

/** A night-city backdrop for when there's no camera (desktop or permission denied). */
function makeBackdrop() {
  const group = new THREE.Group();
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 512;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, "#05040c");
  grad.addColorStop(0.35, "#120c2c");
  grad.addColorStop(0.5, "#3a1c6b");
  grad.addColorStop(0.53, "#1b1233");
  grad.addColorStop(1, "#05040a");
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(300, 32, 16),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, toneMapped: false })
  );
  group.add(sky);

  const grid = new THREE.GridHelper(400, 160, 0x7c3aed, 0x2a1f55);
  grid.position.y = -1.6;
  const gm = grid.material as THREE.Material;
  gm.transparent = true;
  gm.opacity = 0.45;
  group.add(grid);

  const towerMat = new THREE.MeshStandardMaterial({ color: 0x0a0816, metalness: 0.2, roughness: 0.85, envMapIntensity: 0.15 });
  const winMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });
  const winMat2 = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = rand(70, 160);
    const h = rand(12, 70);
    const w = rand(6, 16);
    const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMat);
    tower.position.set(Math.sin(a) * r, h / 2 - 1.6, Math.cos(a) * r);
    tower.lookAt(0, tower.position.y, 0);
    group.add(tower);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * 0.9, 0.35, 0.2), i % 3 ? winMat : winMat2);
    strip.position.set(0, h / 2 - rand(1, 5), w / 2 + 0.1);
    tower.add(strip);
  }
  return group;
}
