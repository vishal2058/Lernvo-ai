// Procedural 3D models: the sniper rifle and four drone classes. Built from primitives
// in code, so there are no model files to download.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// ---------- shared textures ----------

function radialTexture(stops: [number, string][], size = 128) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grad.addColorStop(o, col);
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

let _glow: THREE.Texture | null = null;
let _fire: THREE.Texture | null = null;
let _smoke: THREE.Texture | null = null;

export const textures = {
  glow() {
    return (_glow ??= radialTexture([
      [0, "rgba(255,255,255,1)"],
      [0.2, "rgba(255,255,255,0.8)"],
      [0.5, "rgba(255,255,255,0.2)"],
      [1, "rgba(255,255,255,0)"],
    ]));
  },
  fire() {
    return (_fire ??= radialTexture([
      [0, "rgba(255,255,235,1)"],
      [0.25, "rgba(255,210,90,0.95)"],
      [0.55, "rgba(255,110,20,0.55)"],
      [0.8, "rgba(160,30,10,0.15)"],
      [1, "rgba(80,10,0,0)"],
    ]));
  },
  smoke() {
    if (_smoke) return _smoke;
    const size = 128;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 14; i++) {
      const x = size / 2 + (Math.random() - 0.5) * 40;
      const y = size / 2 + (Math.random() - 0.5) * 40;
      const r = 24 + Math.random() * 30;
      const grad = g.createRadialGradient(x, y, 0, x, y, r);
      grad.addColorStop(0, "rgba(120,115,130,0.35)");
      grad.addColorStop(1, "rgba(120,115,130,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
    }
    _smoke = new THREE.CanvasTexture(c);
    _smoke.colorSpace = THREE.SRGBColorSpace;
    return _smoke;
  },
};

export function glowSprite(color: THREE.ColorRepresentation, size: number, opacity = 1) {
  const s = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.glow(),
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  s.scale.setScalar(size);
  return s;
}

// ---------- Rifle ----------

export type Rifle = {
  group: THREE.Group;
  bolt: THREE.Group;
  mag: THREE.Mesh;
  muzzle: THREE.Object3D;
  flash: THREE.Sprite;
  flashLight: THREE.PointLight;
};

function rbox(w: number, h: number, d: number, r: number, m: THREE.Material) {
  return new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, r), m);
}

function cyl(rt: number, rb: number, len: number, m: THREE.Material, seg = 24) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, len, seg), m);
  mesh.rotation.x = Math.PI / 2; // lie along Z
  return mesh;
}

export function makeRifle(): Rifle {
  const gunmetal = new THREE.MeshPhysicalMaterial({
    color: 0x15161c,
    metalness: 0.85,
    roughness: 0.38,
    clearcoat: 0.4,
    clearcoatRoughness: 0.3,
  });
  const polymer = new THREE.MeshStandardMaterial({ color: 0x1f1c27, metalness: 0.15, roughness: 0.75 });
  const polymerDark = new THREE.MeshStandardMaterial({ color: 0x17151d, metalness: 0.1, roughness: 0.85 });
  const accent = new THREE.MeshStandardMaterial({
    color: 0x8b5cf6,
    emissive: 0x7c3aed,
    emissiveIntensity: 1.1,
    metalness: 0.3,
    roughness: 0.3,
  });
  const cyanAccent = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.6 });
  const lens = new THREE.MeshPhysicalMaterial({
    color: 0x3b2a7a,
    metalness: 0.2,
    roughness: 0.05,
    emissive: 0x2a1b66,
    emissiveIntensity: 0.6,
    clearcoat: 1,
  });

  const g = new THREE.Group();

  // Receiver + chassis
  const receiver = rbox(0.072, 0.085, 0.4, 0.012, gunmetal);
  g.add(receiver);
  const rail = rbox(0.04, 0.012, 0.36, 0.004, polymerDark);
  rail.position.set(0, 0.048, -0.02);
  g.add(rail);
  for (let i = 0; i < 12; i++) {
    const notch = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.006, 0.012), gunmetal);
    notch.position.set(0, 0.056, -0.18 + i * 0.03);
    g.add(notch);
  }

  // Handguard with accent lines and vents
  const hand = rbox(0.08, 0.08, 0.42, 0.016, polymer);
  hand.position.set(0, -0.004, -0.4);
  g.add(hand);
  for (const side of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.012, 0.34), accent);
    stripe.position.set(side * 0.041, 0.012, -0.4);
    g.add(stripe);
    for (let i = 0; i < 5; i++) {
      const vent = rbox(0.006, 0.022, 0.045, 0.004, polymerDark);
      vent.position.set(side * 0.04, -0.016, -0.5 + i * 0.06);
      g.add(vent);
    }
  }

  // Barrel, fluted look, suppressor
  const barrel = cyl(0.014, 0.017, 0.52, gunmetal);
  barrel.position.set(0, 0.005, -0.84);
  g.add(barrel);
  const supp = cyl(0.027, 0.027, 0.22, gunmetal, 32);
  supp.position.set(0, 0.005, -1.18);
  g.add(supp);
  for (let i = 0; i < 3; i++) {
    const ring = cyl(0.029, 0.029, 0.01, polymerDark, 32);
    ring.position.set(0, 0.005, -1.1 - i * 0.07);
    g.add(ring);
  }
  const suppGlow = cyl(0.0285, 0.0285, 0.006, cyanAccent, 32);
  suppGlow.position.set(0, 0.005, -1.27);
  g.add(suppGlow);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.005, -1.31);
  g.add(muzzle);

  // Stock
  const stock = rbox(0.058, 0.11, 0.3, 0.018, polymer);
  stock.position.set(0, -0.022, 0.34);
  g.add(stock);
  const cheek = rbox(0.05, 0.035, 0.18, 0.012, polymerDark);
  cheek.position.set(0, 0.045, 0.34);
  g.add(cheek);
  const butt = rbox(0.064, 0.15, 0.035, 0.014, polymerDark);
  butt.position.set(0, -0.03, 0.5);
  g.add(butt);
  const stockLine = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.006, 0.22), accent);
  stockLine.position.set(0, -0.06, 0.34);
  g.add(stockLine);

  // Pistol grip + trigger guard + trigger
  const grip = rbox(0.044, 0.13, 0.06, 0.014, polymer);
  grip.position.set(0, -0.1, 0.12);
  grip.rotation.x = -0.32;
  g.add(grip);
  const guard = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.005, 8, 24, Math.PI), gunmetal);
  guard.rotation.set(Math.PI, Math.PI / 2, 0);
  guard.position.set(0, -0.045, 0.05);
  g.add(guard);
  const trigger = rbox(0.008, 0.028, 0.01, 0.003, gunmetal);
  trigger.position.set(0, -0.06, 0.05);
  trigger.rotation.x = 0.3;
  g.add(trigger);

  // Magazine
  const mag = rbox(0.05, 0.1, 0.09, 0.008, gunmetal);
  mag.position.set(0, -0.085, -0.06);
  g.add(mag);
  const magBase = rbox(0.054, 0.014, 0.096, 0.004, accent);
  magBase.position.set(0, -0.05, 0);
  mag.add(magBase);

  // Bolt handle (animated)
  const bolt = new THREE.Group();
  bolt.position.set(0.036, 0.022, 0.1);
  const boltArm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 12), gunmetal);
  boltArm.rotation.z = Math.PI / 2;
  boltArm.position.x = 0.03;
  bolt.add(boltArm);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 16, 12), polymerDark);
  knob.position.x = 0.062;
  bolt.add(knob);
  g.add(bolt);

  // Scope
  const scope = new THREE.Group();
  scope.position.set(0, 0.098, -0.04);
  const tube = cyl(0.021, 0.021, 0.34, gunmetal, 32);
  scope.add(tube);
  const front = cyl(0.036, 0.022, 0.1, gunmetal, 32);
  front.position.z = -0.22;
  scope.add(front);
  const rear = cyl(0.022, 0.03, 0.08, gunmetal, 32);
  rear.position.z = 0.2;
  scope.add(rear);
  const lensF = new THREE.Mesh(new THREE.CircleGeometry(0.033, 32), lens);
  lensF.position.z = -0.272;
  lensF.rotation.y = Math.PI;
  scope.add(lensF);
  const lensR = new THREE.Mesh(
    new THREE.CircleGeometry(0.027, 32),
    new THREE.MeshPhysicalMaterial({ color: 0x0c0a14, metalness: 0.3, roughness: 0.08, clearcoat: 1 })
  );
  lensR.position.z = 0.241;
  scope.add(lensR);
  const turretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 20), polymerDark);
  turretTop.position.y = 0.032;
  scope.add(turretTop);
  const turretSide = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.028, 20), polymerDark);
  turretSide.rotation.z = Math.PI / 2;
  turretSide.position.x = 0.032;
  scope.add(turretSide);
  const scopeRing = cyl(0.0225, 0.0225, 0.01, accent, 32);
  scopeRing.position.z = -0.16;
  scope.add(scopeRing);
  for (const z of [-0.1, 0.08]) {
    const mount = rbox(0.03, 0.04, 0.025, 0.005, polymerDark);
    mount.position.set(0, -0.028, z);
    scope.add(mount);
  }
  g.add(scope);

  // Folded bipod
  for (const side of [-1, 1]) {
    const leg = cyl(0.005, 0.005, 0.2, gunmetal, 10);
    leg.position.set(side * 0.018, -0.05, -0.6);
    g.add(leg);
  }

  // Muzzle flash (sprite + light), hidden until fired
  const flash = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.fire(),
      color: 0xffe2a8,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      opacity: 0,
    })
  );
  flash.scale.setScalar(0.35);
  flash.position.copy(muzzle.position).add(new THREE.Vector3(0, 0, -0.08));
  g.add(flash);
  const flashLight = new THREE.PointLight(0xffb060, 0, 2, 2);
  flashLight.position.copy(flash.position);
  g.add(flashLight);

  return { group: g, bolt, mag, muzzle, flash, flashLight };
}

// ---------- Drones ----------

export type DroneKind = "scout" | "striker" | "heavy" | "gold";

export const DRONE_SPECS: Record<
  DroneKind,
  { name: string; hp: number; points: number; scale: number; speed: number; shell: number; accent: number }
> = {
  scout: { name: "Scout", hp: 1, points: 100, scale: 1, speed: 7, shell: 0xdfe3ec, accent: 0x22d3ee },
  striker: { name: "Striker", hp: 2, points: 150, scale: 1.15, speed: 5.5, shell: 0x272a33, accent: 0xff3b5c },
  heavy: { name: "Heavy", hp: 4, points: 300, scale: 1.75, speed: 3.6, shell: 0x3a3550, accent: 0xff8a1f },
  gold: { name: "Golden", hp: 1, points: 500, scale: 0.9, speed: 10, shell: 0xf2c14e, accent: 0xfff1b8 },
};

export type DroneModel = {
  group: THREE.Group;
  body: THREE.Group;
  rotors: THREE.Object3D[];
  core: THREE.Object3D;
  coreGlow: THREE.Sprite;
  lensMat: THREE.MeshStandardMaterial;
  shellMat: THREE.MeshPhysicalMaterial;
};

export function makeDrone(kind: DroneKind): DroneModel {
  const spec = DRONE_SPECS[kind];
  const gold = kind === "gold";
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: spec.shell,
    metalness: gold ? 1 : 0.55,
    roughness: gold ? 0.22 : 0.32,
    clearcoat: 0.8,
    clearcoatRoughness: 0.2,
    emissive: spec.shell,
    emissiveIntensity: 0,
  });
  const dark = new THREE.MeshStandardMaterial({ color: 0x121419, metalness: 0.75, roughness: 0.4 });
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0x0b0d14,
    metalness: 0.1,
    roughness: 0.05,
    clearcoat: 1,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: spec.accent,
    emissive: spec.accent,
    emissiveIntensity: 2.2,
  });
  const lensMat = new THREE.MeshStandardMaterial({
    color: spec.accent,
    emissive: spec.accent,
    emissiveIntensity: 3,
  });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x1a1c22, metalness: 0.4, roughness: 0.5 });
  const discMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const group = new THREE.Group();
  const body = new THREE.Group(); // tilts / wobbles inside the group
  group.add(body);

  // Main shell
  const hull = new THREE.Mesh(new THREE.SphereGeometry(0.32, 40, 24), shellMat);
  hull.scale.set(1, 0.42, 1.25);
  body.add(hull);
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(0.22, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), glass);
  canopy.scale.set(1, 0.55, 1.15);
  canopy.position.y = 0.07;
  body.add(canopy);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.315, 0.012, 8, 64), accentMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1, 1.25, 1);
  body.add(belt);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 12), dark);
  belly.scale.set(1, 0.5, 1.2);
  belly.position.y = -0.1;
  body.add(belly);

  // Front sensor "eye" = weak spot (faces +Z, toward the player)
  const core = new THREE.Group();
  core.position.set(0, -0.04, 0.37);
  const housing = new THREE.Mesh(new THREE.SphereGeometry(0.085, 24, 16), dark);
  core.add(housing);
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 24, 16), lensMat);
  eye.position.z = 0.04;
  core.add(eye);
  const coreGlow = glowSprite(spec.accent, 0.45, 0.9);
  coreGlow.position.z = 0.08;
  core.add(coreGlow);
  body.add(core);

  // Arms, motors, rotors, LEDs
  const rotors: THREE.Object3D[] = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    const dir = new THREE.Vector3(Math.cos(a), 0, Math.sin(a));
    const arm = rbox(0.5, 0.035, 0.06, 0.012, dark);
    arm.rotation.y = -a;
    arm.position.copy(dir).multiplyScalar(0.42);
    body.add(arm);
    const motorPos = dir.clone().multiplyScalar(0.68);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.062, 0.09, 20), shellMat);
    motor.position.copy(motorPos);
    body.add(motor);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.03, 12), accentMat);
    cap.position.copy(motorPos).setY(0.055);
    body.add(cap);

    const rotor = new THREE.Group();
    rotor.position.copy(motorPos).setY(0.07);
    const blade = rbox(0.48, 0.006, 0.045, 0.003, bladeMat);
    rotor.add(blade);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.25, 40), discMat);
    disc.rotation.x = -Math.PI / 2;
    rotor.add(disc);
    body.add(rotor);
    rotors.push(rotor);

    const front = Math.sin(a) > 0;
    const ledColor = front ? spec.accent : 0xff2244;
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.016, 10, 8),
      new THREE.MeshBasicMaterial({ color: ledColor })
    );
    led.position.copy(motorPos).setY(-0.05);
    body.add(led);
    const ledGlow = glowSprite(ledColor, 0.22, 0.85);
    ledGlow.position.copy(led.position);
    body.add(ledGlow);
  }

  // Landing skids
  for (const side of [-1, 1]) {
    const skid = cyl(0.008, 0.008, 0.42, dark, 10);
    skid.position.set(side * 0.17, -0.22, 0);
    body.add(skid);
    for (const z of [-0.12, 0.12]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 8), dark);
      strut.position.set(side * 0.15, -0.16, z);
      strut.rotation.z = side * 0.35;
      body.add(strut);
    }
  }

  // Weapons for attack drones
  if (kind === "striker" || kind === "heavy") {
    const pod = rbox(0.09, 0.07, 0.2, 0.02, dark);
    pod.position.set(0, -0.15, 0.12);
    body.add(pod);
    const barrels = kind === "heavy" ? [-0.025, 0.025] : [0];
    for (const x of barrels) {
      const b = cyl(0.012, 0.012, 0.16, shellMat, 12);
      b.position.set(x, -0.15, 0.28);
      body.add(b);
    }
  }
  if (kind === "heavy") {
    for (const side of [-1, 1]) {
      const plate = rbox(0.06, 0.12, 0.38, 0.02, shellMat);
      plate.position.set(side * 0.3, 0, 0);
      body.add(plate);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.02, 0.3), accentMat);
      stripe.position.set(side * 0.332, 0.02, 0);
      body.add(stripe);
    }
  }
  if (gold) {
    const halo = glowSprite(0xffd36b, 2.2, 0.35);
    body.add(halo);
  }

  group.scale.setScalar(spec.scale);
  return { group, body, rotors, core, coreGlow, lensMat, shellMat };
}
