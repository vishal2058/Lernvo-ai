import * as THREE from "three";
import { text } from "./kit";

// Blood, claw marks and the final colour of the picture.
const DROPS = 1500;
const SPLATS = 44;

/** Round-ish stain with fingers and loose drops, drawn once. */
function splatTexture(seed: number, fingers: number) {
  let s = seed;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  return text(256, 256, (g) => {
    g.fillStyle = "#fff";
    const dot = (x: number, y: number, q: number) => (g.beginPath(), g.arc(x, y, q, 0, 7), g.fill());
    for (let i = 0; i < 16; i++) dot(128 + (r() - 0.5) * 62, 128 + (r() - 0.5) * 62, 24 + r() * 20);
    for (let i = 0; i < fingers; i++) {
      const a = r() * 6.28, far = 56 + r() * 58;
      for (let d = 30; d < far; d += 4) dot(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, Math.max(1.5, 11 - d * 0.085));
      dot(128 + Math.cos(a) * far, 128 + Math.sin(a) * far, 3 + r() * 5);
    }
  });
}
function clawTexture() {
  return text(256, 256, (g) => {
    g.translate(128, 128);
    g.rotate(0.62);
    for (let i = -1; i <= 1; i++) {
      const y = i * 38, l = 112 - Math.abs(i) * 18;
      for (const [w, c] of [[15, "rgba(120,0,8,.9)"], [9, "#ff2a2a"], [3.5, "#fff2e8"]] as const) {
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(-l, y + 10);
        g.quadraticCurveTo(0, y - w - 8, l, y - 4);
        g.quadraticCurveTo(0, y + w - 8, -l, y + 10);
        g.fill();
      }
    }
  });
}

/** Drops that fly, stretch along their path and leave stains where they land. */
export class Blood {
  root = new THREE.Group();
  private pos = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3), 3);
  private vel = new THREE.InstancedBufferAttribute(new Float32Array(DROPS * 3), 3);
  private size = new THREE.InstancedBufferAttribute(new Float32Array(DROPS), 1);
  private next = 0;
  private alive = 0;
  private drops: THREE.Mesh;
  private stains: { m: THREE.Mesh; t: number; size: number }[] = [];
  private stain = 0;
  private pool: THREE.Mesh;
  private poolGoal = 0;
  private claw: THREE.Sprite;
  private clawT = 0;

  constructor() {
    const g = new THREE.InstancedBufferGeometry();
    const quad = new THREE.PlaneGeometry(2, 2);
    g.index = quad.index;
    g.setAttribute("position", quad.attributes.position);
    for (const a of [this.pos, this.vel, this.size]) a.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute("at", this.pos);
    g.setAttribute("vel", this.vel);
    g.setAttribute("size", this.size);
    g.instanceCount = DROPS;
    this.drops = new THREE.Mesh(g, new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec3 at, vel; attribute float size; varying vec2 q;
        void main(){ q = position.xy; vec4 p = modelViewMatrix * vec4(at, 1.); vec3 v = mat3(modelViewMatrix) * vel;
          if (p.z > -.9) { gl_Position = vec4(2., 2., 2., 1.); return; } float s = length(v.xy); vec2 d = s > .05 ? v.xy / s : vec2(0., 1.);
          p.xy += d * position.y * (size + min(s * .011, size * 9.)) + vec2(d.y, -d.x) * position.x * size;
          gl_Position = size > 0. ? projectionMatrix * p : vec4(2., 2., 2., 1.); }`,
      fragmentShader: `varying vec2 q;
        void main(){ float r = dot(q, q); if (r > 1.) discard;
          vec3 c = mix(vec3(.27, .001, .006), vec3(.09, 0., .003), r) + vec3(.4, .1, .09) * smoothstep(.12, .0, dot(q - vec2(-.3, .5), q - vec2(-.3, .5)));
          gl_FragColor = vec4(c, smoothstep(1., .7, r));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
    this.drops.frustumCulled = false;
    this.root.add(this.drops);

    const flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const wet = [11, 29, 53].map((s, i) => new THREE.MeshStandardMaterial({ alphaMap: splatTexture(s, 6 + i * 4), color: 0x6a0308, roughness: 0.16, metalness: 0.1, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    for (let i = 0; i < SPLATS; i++) {
      const m = new THREE.Mesh(flat, wet[i % 3]);
      m.visible = false;
      m.receiveShadow = true;
      this.root.add(m);
      this.stains.push({ m, t: 0, size: 0 });
    }
    this.pool = new THREE.Mesh(flat, wet[0]);
    this.pool.visible = false;
    this.root.add(this.pool);
    this.claw = new THREE.Sprite(new THREE.SpriteMaterial({ map: clawTexture(), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }));
    this.claw.visible = false;
    this.claw.renderOrder = 6;
    this.root.add(this.claw);
  }

  /** Throws drops from a point along a direction. */
  spray(at: THREE.Vector3, dir: THREE.Vector3, count: number, speed: number, spread = 0.5) {
    const v = new THREE.Vector3(), side = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      const k = (this.next = (this.next + 1) % DROPS);
      v.copy(dir).addScaledVector(side.randomDirection(), spread * Math.random()).multiplyScalar(speed * (0.35 + Math.random() * 0.75));
      this.pos.setXYZ(k, at.x, at.y, at.z);
      this.vel.setXYZ(k, v.x, v.y, v.z);
      this.size.setX(k, 0.0013 + Math.pow(Math.random(), 4) * 0.005);
    }
    this.alive = 3;
  }
  slash(at: THREE.Vector3) {
    this.claw.position.copy(at);
    this.claw.visible = true;
    this.clawT = 0.42;
  }
  spill(x: number, z: number, size: number) {
    this.pool.position.set(x, 0.024, z);
    this.pool.visible = true;
    this.poolGoal = size;
  }
  private land(x: number, z: number, size: number) {
    const s = this.stains[(this.stain = (this.stain + 1) % SPLATS)];
    s.m.position.set(x, 0.016 + (this.stain % 9) * 0.0007, z);
    s.m.rotation.y = Math.random() * 6.28;
    s.m.visible = true;
    s.t = 0;
    s.size = size;
    s.m.scale.setScalar(0.01);
  }
  update(dt: number) {
    if (this.alive > 0) {
      this.alive -= dt;
      for (let k = 0; k < DROPS; k++) {
        const q = this.size.getX(k);
        if (q <= 0) continue;
        const vy = this.vel.getY(k) - 8.5 * dt;
        this.vel.setY(k, vy);
        const x = this.pos.getX(k) + this.vel.getX(k) * dt, y = this.pos.getY(k) + vy * dt, z = this.pos.getZ(k) + this.vel.getZ(k) * dt;
        this.pos.setXYZ(k, x, y, z);
        if (y < 0.02 || this.alive <= 0) {
          this.size.setX(k, 0);
          if (q > 0.0037) this.land(x, z, q * (42 + Math.random() * 26));
        }
      }
      this.pos.needsUpdate = this.vel.needsUpdate = this.size.needsUpdate = true;
    }
    for (const s of this.stains) if (s.m.visible && s.t < 1) (s.t = Math.min(1, s.t + dt * 7)), s.m.scale.setScalar(s.size * s.t);
    if (this.pool.visible) this.pool.scale.setScalar(this.pool.scale.x + (this.poolGoal - this.pool.scale.x) * (1 - Math.exp(-dt * 1.3)));
    if (this.clawT > 0) {
      this.clawT -= dt;
      const u = 1 - Math.max(0, this.clawT) / 0.42;
      this.claw.scale.setScalar(0.42 + u * 0.16);
      this.claw.material.opacity = Math.min(1, (1 - u) * 1.8);
      this.claw.visible = this.clawT > 0;
    }
  }
  clear() {
    this.size.array.fill(0);
    this.size.needsUpdate = true;
    this.alive = this.clawT = 0;
    this.claw.visible = this.pool.visible = false;
    this.pool.scale.setScalar(0.01);
    for (const s of this.stains) s.m.visible = false;
  }
}

/** Paints blood on the screen: splashes near the edges, fine spray, and runs that grow with u from 0 to 1. */
export function paintGlass(c: HTMLCanvasElement, seed: number, heavy: boolean, u: number) {
  const w = (c.width = Math.max(1, Math.round(c.clientWidth * 0.75))), h = (c.height = Math.max(1, Math.round(c.clientHeight * 0.75)));
  const g = c.getContext("2d");
  if (!g) return;
  let q = seed * 7919 + 17;
  const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
  const unit = Math.min(w, h) / 100;
  // one shape: a dark, thick edge with a thinner, lighter middle
  const shape = new Path2D();
  const dot = (x: number, y: number, s: number, along = 0, a = 0) => {
    shape.moveTo(x + Math.cos(a) * (s + along), y + Math.sin(a) * (s + along));
    shape.ellipse(x, y, s + along, s, a, 0, 7);
  };
  for (let i = 0, count = heavy ? 9 : 4; i < count; i++) {
    const side = Math.floor(r() * 4), along = 0.04 + r() * 0.92, off = r() * 0.07;
    const x = (side === 0 ? off : side === 1 ? 1 - off : along) * w, y = (side === 2 ? off : side === 3 ? 1 - off : along) * h;
    const size = unit * (2.2 + r() * (heavy ? 5 : 3.4));
    for (let k = 0; k < 9; k++) dot(x + (r() - 0.5) * size * 1.5, y + (r() - 0.5) * size * 1.5, size * (0.35 + r() * 0.45));
    // spray thrown outwards: long thin drops, smaller the further they fly
    for (let k = 0; k < 46; k++) {
      const a = r() * 6.283, d = size * (1 + r() * r() * 4.6), s = Math.max(0.5, size * 0.17 * r() * (1.25 - d / (size * 6)));
      dot(x + Math.cos(a) * d, y + Math.sin(a) * d, s, s * r() * 3.2, a);
    }
    for (let k = 0; k < 4; k++) {
      const dx = x + (r() - 0.5) * size * 1.7, wide = size * (0.05 + r() * 0.07), len = size * (1 + r() * 5.5) * (1 - (1 - u) ** 3);
      shape.rect(dx - wide, y, wide * 2, len);
      dot(dx, y + len, wide * 1.45, wide * 0.7, Math.PI / 2);
    }
  }
  g.fillStyle = "rgba(104,3,10,.93)";
  g.fill(shape, "nonzero");
  g.save();
  g.clip(shape, "nonzero");
  g.filter = `blur(${(unit * 0.8).toFixed(1)}px)`;
  g.lineWidth = unit * 1.1;
  g.strokeStyle = "rgba(28,0,3,.75)";
  g.stroke(shape);
  g.restore();
}

/** Last pass: richer colour, cool shadows and warm light, darker corners, and a red jolt on a hit. */
export const GRADE = {
  uniforms: { tDiffuse: { value: null }, danger: { value: 0 }, hit: { value: 0 } },
  vertexShader: "varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; uniform float danger, hit; varying vec2 u;
    void main(){ vec2 d = u - .5; float r = dot(d, d); vec2 o = d * r * hit * .022;
      vec3 c = vec3(texture2D(tDiffuse, u + o).r, texture2D(tDiffuse, u).g, texture2D(tDiffuse, u - o).b);
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, 1.2 - danger * .12);
      c = mix(c, c * c * (3. - 2. * c), .38);
      c += mix(vec3(-.012, .006, .03), vec3(.035, .012, -.022), smoothstep(.12, .75, l)) * (1. - danger * .5);
      c = mix(c, c * vec3(1.12, .86, .86), danger * .5 + hit * .4);
      c *= 1. - smoothstep(.16, .62, r) * (.42 + danger * .2);
      gl_FragColor = vec4(c, 1.); }`,
};
