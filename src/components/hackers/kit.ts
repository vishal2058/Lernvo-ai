import * as THREE from "three";

// Small building helpers and hand-drawn textures shared by every place in the game.
let seed = 7;
export const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const reseed = (n: number) => (seed = n * 7919 + 13);
export const between = (a: number, b: number) => a + rand() * (b - a);
export const { lerp, smoothstep, clamp } = THREE.MathUtils;
export type V3 = [number, number, number];

function draw(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void, color = true) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  paint(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
const speckle = (g: CanvasRenderingContext2D, n: number, max: number, lo = 110, hi = 240, a = 0.22) => {
  for (let i = 0; i < n; i++) {
    const v = lo + rand() * (hi - lo);
    g.fillStyle = `rgba(${v},${v - 3},${v + 4},${0.05 + rand() * a})`;
    const r = rand() * rand() * max + 0.6;
    g.beginPath();
    g.ellipse(rand() * 256, rand() * 256, r, r * (0.5 + rand() * 0.6), rand() * 3, 0, 7);
    g.fill();
  }
};
const cracks = (g: CanvasRenderingContext2D, n: number, style = "rgba(30,28,40,.5)") => {
  g.strokeStyle = style;
  for (let i = 0; i < n; i++) {
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    let x = rand() * 256, y = rand() * 256;
    g.moveTo(x, y);
    for (let k = 0; k < 6; k++) g.lineTo((x += (rand() - 0.5) * 50), (y += (rand() - 0.4) * 42));
    g.stroke();
  }
};
const PAINT = {
  stone: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#b4b4b6";
    g.fillRect(0, 0, 256, 256);
    speckle(g, 2600, 11);
    cracks(g, 7);
    const e = g.createRadialGradient(128, 128, 70, 128, 128, 185);
    e.addColorStop(0, "rgba(16,16,30,0)");
    e.addColorStop(1, "rgba(16,16,30,.6)");
    g.fillStyle = e;
    g.fillRect(0, 0, 256, 256);
  },
  rock: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#a2a2a2";
    g.fillRect(0, 0, 256, 256);
    speckle(g, 1500, 26, 70, 230, 0.2);
    cracks(g, 12, "rgba(20,18,20,.45)");
  },
  ground: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#b0b0b0";
    g.fillRect(0, 0, 256, 256);
    speckle(g, 3800, 7, 80, 240, 0.35);
  },
  planks: (g: CanvasRenderingContext2D) => {
    for (let i = 0; i < 4; i++) {
      const v = 140 + rand() * 60;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(i * 64, 0, 64, 256);
      for (let k = 0; k < 26; k++) {
        const d = 60 + rand() * 90;
        g.strokeStyle = `rgba(${d},${d},${d},.28)`;
        g.lineWidth = 0.5 + rand() * 1.6;
        const x = i * 64 + rand() * 64;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x + (rand() - 0.5) * 12, 80, x + (rand() - 0.5) * 12, 170, x, 256);
        g.stroke();
      }
      g.fillStyle = "rgba(10,8,10,.85)";
      g.fillRect(i * 64, 0, 2.5, 256);
      const y = rand() * 200 + 20;
      g.fillRect(i * 64, y, 64, 2.5);
      for (const q of [-9, 9]) g.fillRect(i * 64 + 12, y + q, 4, 4), g.fillRect(i * 64 + 50, y + q, 4, 4);
    }
  },
  plates: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#a9adb4";
    g.fillRect(0, 0, 256, 256);
    speckle(g, 500, 16, 120, 210, 0.12);
    for (let i = 0; i < 60; i++) {
      g.strokeStyle = `rgba(${rand() > 0.5 ? "240,244,250" : "50,52,60"},.16)`;
      const x = rand() * 256, y = rand() * 256;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (rand() - 0.5) * 60, y + (rand() - 0.5) * 18);
      g.stroke();
    }
    g.strokeStyle = "rgba(24,26,34,.9)";
    g.lineWidth = 4;
    g.strokeRect(2, 2, 252, 252);
    g.fillStyle = "rgba(40,42,52,.9)";
    for (let i = 0; i < 8; i++) for (const [x, y] of [[16 + i * 32, 13], [16 + i * 32, 243], [13, 16 + i * 32], [243, 16 + i * 32]]) g.fillRect(x - 3, y - 3, 6, 6);
  },
  glyphs: (g: CanvasRenderingContext2D) => {
    PAINT.stone(g);
    g.strokeStyle = g.fillStyle = "rgba(58,34,14,.85)";
    g.lineWidth = 4;
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 4; c++) {
        const x = c * 64 + 14, y = r * 64 + 12;
        const k = Math.floor(rand() * 6);
        g.beginPath();
        if (k === 0) g.arc(x + 18, y + 18, 13, 0, 7), g.moveTo(x + 18, y + 31), g.lineTo(x + 18, y + 44);
        else if (k === 1) for (let i = 0; i < 3; i++) g.moveTo(x, y + 10 + i * 12), g.lineTo(x + 9, y + 4 + i * 12), g.lineTo(x + 18, y + 10 + i * 12), g.lineTo(x + 27, y + 4 + i * 12), g.lineTo(x + 36, y + 10 + i * 12);
        else if (k === 2) g.ellipse(x + 18, y + 20, 17, 9, 0, 0, 7), g.moveTo(x + 18, y + 29), g.lineTo(x + 12, y + 42);
        else if (k === 3) g.moveTo(x + 18, y), g.lineTo(x + 36, y + 38), g.lineTo(x, y + 38), g.closePath();
        else if (k === 4) g.rect(x + 4, y + 4, 28, 34), g.moveTo(x + 18, y + 4), g.lineTo(x + 18, y + 38);
        else g.arc(x + 18, y + 12, 9, 0, 7), g.moveTo(x + 18, y + 21), g.lineTo(x + 18, y + 42), g.moveTo(x + 4, y + 28), g.lineTo(x + 32, y + 28);
        g.stroke();
      }
  },
  scales: (g: CanvasRenderingContext2D) => {
    g.fillStyle = "#c9c9c9";
    g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 17; y++)
      for (let x = 0; x < 17; x++) {
        const cx = x * 16 + (y % 2) * 8, cy = y * 16;
        const e = g.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, 11);
        e.addColorStop(0, "#fff");
        e.addColorStop(0.6, "#bdbdbd");
        e.addColorStop(1, "#4a4a4a");
        g.fillStyle = e;
        g.beginPath();
        g.moveTo(cx, cy - 9);
        g.lineTo(cx + 8, cy);
        g.lineTo(cx, cy + 9);
        g.lineTo(cx - 8, cy);
        g.fill();
      }
  },
};
export type Surface = keyof typeof PAINT;
const surfaces = new Map<Surface, THREE.CanvasTexture>();
export function surface(kind: Surface) {
  let t = surfaces.get(kind);
  if (!t) surfaces.set(kind, (t = draw(256, 256, PAINT[kind])));
  return t;
}
/** A lit material with one of the drawn textures. */
export function mat(color: number, kind?: Surface, o: THREE.MeshStandardMaterialParameters & { repeat?: [number, number]; bump?: number } = {}) {
  const { repeat, bump, ...rest } = o;
  let map: THREE.Texture | null = kind ? surface(kind) : null;
  if (map && repeat) {
    map = map.clone();
    map.repeat.set(...repeat);
  }
  return new THREE.MeshStandardMaterial({ color, roughness: 0.92, ...(map ? { map, bumpMap: map, bumpScale: bump ?? 2 } : {}), ...rest });
}
export const glowMat = (color: number, power = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), toneMapped: false });

const glows = new Map<string, THREE.CanvasTexture>();
/** Soft round light, tinted by the sprite's colour. */
export function softGlow(core = 0.3) {
  const k = `g${core}`;
  if (!glows.has(k))
    glows.set(k, draw(128, 128, (g) => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, "rgba(255,255,255,.95)");
      r.addColorStop(core, "rgba(255,255,255,.28)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }));
  return glows.get(k)!;
}
/** Soft ring for shock waves. */
export function ringGlow() {
  if (!glows.has("ring"))
    glows.set("ring", draw(256, 256, (g) => {
      const r = g.createRadialGradient(128, 128, 60, 128, 128, 127);
      r.addColorStop(0, "rgba(255,255,255,0)");
      r.addColorStop(0.62, "rgba(255,255,255,.16)");
      r.addColorStop(0.76, "rgba(255,255,255,1)");
      r.addColorStop(0.84, "rgba(255,255,255,.3)");
      r.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = r;
      g.fillRect(0, 0, 256, 256);
    }));
  return glows.get("ring")!;
}
export function halo(color: number, size: number, opacity = 1, add = true) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softGlow(), color, opacity, transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.scale.setScalar(size);
  return s;
}
export function flameTexture() {
  if (!glows.has("flame"))
    glows.set("flame", draw(64, 128, (g) => {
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
    }));
  return glows.get("flame")!;
}
export const text = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => draw(w, h, paint);

/** Collects parts of one place and draws repeated blocks in a single call. */
export class Kit {
  root = new THREE.Group();
  constructor(public lite: boolean) {}
  add<T extends THREE.Object3D>(o: T, p?: V3, r?: V3, parent: THREE.Object3D = this.root) {
    if (p) o.position.set(...p);
    if (r) o.rotation.set(...r);
    parent.add(o);
    return o;
  }
  mesh(geo: THREE.BufferGeometry, m: THREE.Material, p?: V3, r?: V3, parent?: THREE.Object3D, shadow = true) {
    const o = new THREE.Mesh(geo, m);
    o.castShadow = shadow;
    o.receiveShadow = true;
    return this.add(o, p, r, parent);
  }
  box(w: number, h: number, d: number, m: THREE.Material, p?: V3, r?: V3, parent?: THREE.Object3D) {
    return this.mesh(new THREE.BoxGeometry(w, h, d), m, p, r, parent);
  }
  many(geo: THREE.BufferGeometry, m: THREE.Material, list: { p: V3; s?: V3 | number; r?: V3; c?: THREE.Color }[], shadow = false) {
    const o = new THREE.InstancedMesh(geo, m, Math.max(1, list.length));
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), v = new THREE.Vector3();
    list.forEach((x, i) => {
      if (typeof x.s === "number") s.setScalar(x.s);
      else s.set(...(x.s ?? [1, 1, 1]));
      o.setMatrixAt(i, M.compose(v.set(...x.p), q.setFromEuler(e.set(...(x.r ?? [0, 0, 0]))), s));
      if (x.c) o.setColorAt(i, x.c);
    });
    o.receiveShadow = true;
    o.castShadow = shadow;
    return this.add(o);
  }
  /** Uneven ground. `flat` keeps the middle, where everyone walks, level. */
  ground(m: THREE.Material, size: V3 = [40, 34, 0.5], z = -9, flat = 2.6) {
    const g = new THREE.PlaneGeometry(size[0], size[1], 70, 60).rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getZ(i) + z;
      const n = Math.sin(x * 1.7 + y * 0.9) * 0.5 + Math.sin(x * 0.6 - y * 1.3) * 0.7 + Math.sin(y * 3.1 + x * 2.3) * 0.25;
      p.setY(i, (n * 0.35 + 0.35) * size[2] * smoothstep(Math.abs(x), flat, flat + 3.5) + n * 0.012);
    }
    g.computeVertexNormals();
    return this.mesh(g, m, [0, 0, z], undefined, undefined, false);
  }
  torch(p: V3, flames: THREE.Sprite[], tint = 0xffffff, bowl = true) {
    if (bowl) {
      const iron = mat(0x3c3e4a, "plates", { metalness: 0.6, roughness: 0.5 });
      this.mesh(new THREE.CylinderGeometry(0.05, 0.03, 0.55, 8), mat(0x5a3a22, "planks"), [p[0] + Math.sign(p[0]) * 0.08, p[1] - 0.33, p[2]], [0, 0, p[0] > 0 ? 0.28 : -0.28]);
      this.mesh(new THREE.CylinderGeometry(0.12, 0.07, 0.14, 10), iron, [p[0], p[1] - 0.05, p[2]]);
    }
    const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTexture(), color: tint, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false }));
    f.center.set(0.5, 0.08);
    this.add(f, p);
    flames.push(f);
    const h = halo(tint === 0xffffff ? 0xff7a2a : tint, 3.2, 0.5);
    this.add(h, [p[0], p[1] + 0.25, p[2]]);
  }
}
export function flicker(flames: THREE.Sprite[], t: number, size = 1) {
  flames.forEach((f, i) => {
    const k = 1 + Math.sin(t * 13 + i * 3) * 0.09 + Math.sin(t * 23 + i) * 0.07;
    f.scale.set(0.46 * (2 - k) * size, 0.95 * k * size, 1);
    f.material.rotation = Math.sin(t * 7 + i * 2) * 0.07;
  });
}

/** Rain, snow, ash or sand that loops forever inside a box around the boy. */
export class Weather {
  mesh: THREE.Object3D;
  private u: { t: { value: number }; map: { value: THREE.Texture } };
  constructor(kind: "rain" | "points", n: number, color: number, public v: V3, size: number, area: V3 = [13, 7, 20], alpha = 0.7) {
    const pos = new Float32Array(n * 3 * (kind === "rain" ? 2 : 1));
    const end = new Float32Array(n * (kind === "rain" ? 2 : 1));
    for (let i = 0; i < n; i++) {
      const p = [(rand() - 0.5) * area[0], rand() * area[1], (rand() - 0.5) * area[2] - 5];
      if (kind === "rain") pos.set([...p, ...p], i * 6), (end[i * 2 + 1] = 1);
      else pos.set(p, i * 3), (end[i] = 0.4 + rand());
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("k", new THREE.BufferAttribute(end, 1));
    this.u = { t: { value: 0 }, map: { value: softGlow() } };
    const m = new THREE.ShaderMaterial({
      uniforms: { ...this.u, c: { value: new THREE.Color(color) }, v: { value: new THREE.Vector3(...v) }, a: { value: new THREE.Vector3(...area) }, s: { value: size }, o: { value: alpha } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `attribute float k; uniform float t, s; uniform vec3 v, a; varying float f;
        void main(){ vec3 p = position; float w = ${kind === "rain" ? "0." : "p.x * 7. + p.z * 3."};
          p += v * t * ${kind === "rain" ? "1." : "(.6 + k * .5)"} + vec3(sin(t * .9 + w), 0., cos(t * .7 + w)) * ${kind === "rain" ? "0." : ".25"};
          p.xz = mod(p.xz + a.xz * .5 + vec2(0., 5.), a.xz) - a.xz * .5 - vec2(0., 5.); p.y = mod(p.y, a.y);
          ${kind === "rain" ? "p -= normalize(v) * k * s;" : ""}
          vec4 q = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * q;
          f = ${kind === "rain" ? "1. - k" : "smoothstep(0., .8, p.y) * smoothstep(a.y, a.y - 1.2, p.y)"} * smoothstep(-.6, -1.6, q.z);
          ${kind === "rain" ? "" : "gl_PointSize = min(26., s * k * 300. / -q.z);"} }`,
      fragmentShader: `uniform vec3 c; uniform float o; uniform sampler2D map; varying float f; void main(){ gl_FragColor = vec4(c, f * o${kind === "rain" ? "" : " * texture2D(map, gl_PointCoord).a"}); }`,
    });
    this.mesh = kind === "rain" ? new THREE.LineSegments(g, m) : new THREE.Points(g, m);
    this.mesh.frustumCulled = false;
  }
  update(t: number) {
    this.u.t.value = t;
  }
}
