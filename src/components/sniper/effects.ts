// Explosions, sparks, smoke, debris and bullet tracers.
import * as THREE from "three";
import { textures } from "./models";

type Fx = { update(dt: number, camera: THREE.Camera): boolean; dispose(): void };

const _v = new THREE.Vector3();
const debrisGeos = [
  new THREE.BoxGeometry(0.12, 0.03, 0.06),
  new THREE.BoxGeometry(0.22, 0.02, 0.04),
  new THREE.TetrahedronGeometry(0.06),
  new THREE.CylinderGeometry(0.03, 0.04, 0.06, 8),
];
const ringGeo = new THREE.RingGeometry(0.85, 1, 48);
const boxGeo = new THREE.BoxGeometry(1, 1, 1);

export class Effects {
  private items: Fx[] = [];
  private light: THREE.PointLight;
  private lightLife = 0;

  constructor(private scene: THREE.Scene) {
    this.light = new THREE.PointLight(0xff9a4a, 0, 40, 1.6);
    scene.add(this.light);
  }

  private add(fx: Fx) {
    this.items.push(fx);
  }

  explode(pos: THREE.Vector3, accent: number, shellColor: number, size = 1) {
    const scene = this.scene;
    this.light.position.copy(pos);
    this.light.intensity = 220 * size;
    this.lightLife = 0.45;

    // Fireballs
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures.fire(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        rotation: Math.random() * Math.PI * 2,
      });
      const s = new THREE.Sprite(mat);
      s.position.copy(pos);
      const vel = new THREE.Vector3().randomDirection().multiplyScalar((1 + Math.random() * 3) * size);
      const life = 0.5 + Math.random() * 0.5;
      const maxScale = (1.2 + Math.random() * 1.6) * size;
      let t = 0;
      scene.add(s);
      this.add({
        update(dt) {
          t += dt;
          const k = t / life;
          s.position.addScaledVector(vel, dt);
          vel.multiplyScalar(1 - dt * 3);
          s.scale.setScalar(maxScale * (0.3 + 0.7 * Math.sqrt(Math.min(1, k))));
          mat.opacity = Math.max(0, 1 - k * k);
          mat.color.setHSL(0.1 - k * 0.08, 1, 0.6 - k * 0.3);
          return t < life;
        },
        dispose() {
          scene.remove(s);
          mat.dispose();
        },
      });
    }

    // Smoke
    for (let i = 0; i < 9; i++) {
      const mat = new THREE.SpriteMaterial({
        map: textures.smoke(),
        transparent: true,
        depthWrite: false,
        color: 0x8a8494,
        rotation: Math.random() * Math.PI * 2,
        opacity: 0,
      });
      const s = new THREE.Sprite(mat);
      s.position.copy(pos).add(_v.randomDirection().multiplyScalar(0.4 * size));
      const vel = new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.6 + Math.random() * 0.8, (Math.random() - 0.5) * 0.8);
      const life = 1.8 + Math.random() * 1.2;
      let t = 0;
      scene.add(s);
      this.add({
        update(dt) {
          t += dt;
          const k = t / life;
          s.position.addScaledVector(vel, dt);
          s.scale.setScalar((1 + k * 3) * size);
          mat.opacity = Math.min(0.55, t * 3) * (1 - k);
          mat.rotation += dt * 0.3;
          return t < life;
        },
        dispose() {
          scene.remove(s);
          mat.dispose();
        },
      });
    }

    this.sparks(pos, 0xffc46b, 70, 9 * size);
    this.sparks(pos, accent, 30, 6 * size);

    // Shockwave ring
    {
      const mat = new THREE.MeshBasicMaterial({
        color: accent,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, mat);
      ring.position.copy(pos);
      scene.add(ring);
      let t = 0;
      this.add({
        update(dt, camera) {
          t += dt;
          ring.quaternion.copy(camera.quaternion);
          ring.scale.setScalar((0.5 + t * 14) * size);
          mat.opacity = Math.max(0, 1 - t / 0.45);
          return t < 0.45;
        },
        dispose() {
          scene.remove(ring);
          mat.dispose();
        },
      });
    }

    // Debris chunks, some still burning
    const debrisMat = new THREE.MeshStandardMaterial({ color: shellColor, metalness: 0.6, roughness: 0.4 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x15161b, metalness: 0.7, roughness: 0.5 });
    let alive = 12;
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(debrisGeos[i % debrisGeos.length], i % 3 === 0 ? darkMat : debrisMat);
      m.position.copy(pos);
      m.scale.setScalar(size * (0.8 + Math.random() * 0.8));
      const vel = new THREE.Vector3().randomDirection().multiplyScalar((3 + Math.random() * 5) * size);
      vel.y += 2.5;
      const spin = new THREE.Vector3(Math.random() * 12, Math.random() * 12, Math.random() * 12);
      if (i % 2 === 0) {
        const ember = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: textures.fire(),
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        ember.scale.setScalar(0.5);
        m.add(ember);
      }
      scene.add(m);
      const life = 2 + Math.random() * 1.2;
      let t = 0;
      this.add({
        update(dt) {
          t += dt;
          vel.y -= 9.8 * dt;
          m.position.addScaledVector(vel, dt);
          m.rotation.x += spin.x * dt;
          m.rotation.y += spin.y * dt;
          m.rotation.z += spin.z * dt;
          const ember = m.children[0] as THREE.Sprite | undefined;
          if (ember) (ember.material as THREE.SpriteMaterial).opacity = Math.max(0, 1 - t / 1.2);
          return t < life;
        },
        dispose() {
          scene.remove(m);
          const ember = m.children[0] as THREE.Sprite | undefined;
          if (ember) (ember.material as THREE.SpriteMaterial).dispose();
          if (--alive === 0) {
            debrisMat.dispose();
            darkMat.dispose();
          }
        },
      });
    }
  }

  sparks(pos: THREE.Vector3, color: number, count = 24, speed = 6) {
    const scene = this.scene;
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3);
    const v = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p.set([pos.x, pos.y, pos.z], i * 3);
      _v.randomDirection().multiplyScalar(speed * (0.3 + Math.random()));
      v.set([_v.x, _v.y + 1.5, _v.z], i * 3);
    }
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    const mat = new THREE.PointsMaterial({
      color,
      size: 0.14,
      map: textures.glow(),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    scene.add(pts);
    let t = 0;
    const life = 0.9;
    this.add({
      update(dt) {
        t += dt;
        for (let i = 0; i < count; i++) {
          v[i * 3 + 1] -= 9.8 * dt;
          p[i * 3] += v[i * 3] * dt;
          p[i * 3 + 1] += v[i * 3 + 1] * dt;
          p[i * 3 + 2] += v[i * 3 + 2] * dt;
        }
        geo.attributes.position.needsUpdate = true;
        mat.opacity = Math.max(0, 1 - t / life);
        return t < life;
      },
      dispose() {
        scene.remove(pts);
        geo.dispose();
        mat.dispose();
      },
    });
  }

  tracer(from: THREE.Vector3, to: THREE.Vector3) {
    const scene = this.scene;
    const len = from.distanceTo(to);
    const mk = (color: number, w: number) => {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const m = new THREE.Mesh(boxGeo, mat);
      m.position.copy(from).lerp(to, 0.5);
      m.lookAt(to);
      m.scale.set(w, w, len);
      scene.add(m);
      return { m, mat };
    };
    const outer = mk(0x8b5cf6, 0.05);
    const inner = mk(0xffffff, 0.015);
    let t = 0;
    this.add({
      update(dt) {
        t += dt;
        const k = 1 - t / 0.18;
        outer.mat.opacity = Math.max(0, k * 0.8);
        inner.mat.opacity = Math.max(0, k);
        return t < 0.18;
      },
      dispose() {
        for (const o of [outer, inner]) {
          scene.remove(o.m);
          o.mat.dispose();
        }
      },
    });
  }

  update(dt: number, camera: THREE.Camera) {
    if (this.lightLife > 0) {
      this.lightLife -= dt;
      this.light.intensity *= Math.exp(-dt * 7);
      if (this.lightLife <= 0) this.light.intensity = 0;
    }
    for (let i = this.items.length - 1; i >= 0; i--) {
      if (!this.items[i].update(dt, camera)) {
        this.items[i].dispose();
        this.items.splice(i, 1);
      }
    }
  }

  dispose() {
    for (const fx of this.items) fx.dispose();
    this.items = [];
    this.scene.remove(this.light);
  }
}
