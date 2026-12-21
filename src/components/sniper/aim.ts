// Turns phone motion (gyroscope / compass) into camera rotation, so the 3D world stays
// "pinned" to the real room while you turn around. Falls back to drag / mouse look.
import * as THREE from "three";

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const Y_AXIS = new THREE.Vector3(0, 1, 0);
// Device frame → camera frame (camera looks out of the back of the phone)
const Q_DEVICE_TO_CAM = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));

export async function requestMotionPermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return false;
  const D = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> };
  if (typeof D.requestPermission === "function") {
    try {
      return (await D.requestPermission()) === "granted";
    } catch {
      return false;
    }
  }
  return true;
}

export class Aim {
  /** True once real orientation readings arrive. */
  gyro = false;
  /** Manual look (drag / mouse), radians. With gyro, yaw is an extra turn on top. */
  yaw = 0;
  pitch = 0;

  private alpha = 0;
  private beta = 0;
  private gamma = 0;
  private yawZero: number | null = null;
  private euler = new THREE.Euler();
  private q = new THREE.Quaternion();
  private qTmp = new THREE.Quaternion();
  private target = new THREE.Quaternion();
  private current = new THREE.Quaternion();
  private first = true;

  start() {
    window.addEventListener("deviceorientation", this.onOrientation);
  }

  stop() {
    window.removeEventListener("deviceorientation", this.onOrientation);
  }

  /** Makes the direction you're facing right now the "front" of the battlefield. */
  recenter() {
    this.yawZero = null;
    this.yaw = 0;
  }

  look(dx: number, dy: number) {
    this.yaw -= dx;
    if (!this.gyro) this.pitch = THREE.MathUtils.clamp(this.pitch - dy, -1.35, 1.35);
  }

  private onOrientation = (e: DeviceOrientationEvent) => {
    if (e.alpha == null || e.beta == null || e.gamma == null) return;
    this.alpha = THREE.MathUtils.degToRad(e.alpha);
    this.beta = THREE.MathUtils.degToRad(e.beta);
    this.gamma = THREE.MathUtils.degToRad(e.gamma);
    if (!this.gyro) {
      this.gyro = true;
      this.pitch = 0;
    }
  };

  private screenAngle() {
    const a = typeof screen !== "undefined" && screen.orientation ? screen.orientation.angle : 0;
    return THREE.MathUtils.degToRad(a || 0);
  }

  update(camera: THREE.Camera, dt: number) {
    if (this.gyro) {
      this.euler.set(this.beta, this.alpha, -this.gamma, "YXZ");
      this.q.setFromEuler(this.euler);
      this.q.multiply(Q_DEVICE_TO_CAM);
      this.q.multiply(this.qTmp.setFromAxisAngle(Z_AXIS, -this.screenAngle()));
      if (this.yawZero === null) {
        this.yawZero = new THREE.Euler().setFromQuaternion(this.q, "YXZ").y;
      }
      this.qTmp.setFromAxisAngle(Y_AXIS, -this.yawZero + this.yaw);
      this.target.copy(this.qTmp).multiply(this.q);
    } else {
      this.euler.set(this.pitch, this.yaw, 0, "YXZ");
      this.target.setFromEuler(this.euler);
    }
    if (this.first) {
      this.current.copy(this.target);
      this.first = false;
    } else {
      // Light smoothing removes sensor jitter without feeling laggy
      this.current.slerp(this.target, 1 - Math.exp(-dt * (this.gyro ? 28 : 40)));
    }
    camera.quaternion.copy(this.current);
  }
}
