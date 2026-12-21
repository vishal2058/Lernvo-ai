// Friend Tag: finds faces in the camera feed with MediaPipe Face Landmarker.
// The library loads only when a face mode starts. Its WASM comes from jsDelivr and the
// model from Google's MediaPipe storage, straight to the player's device.
import type { FaceLandmarker, NormalizedLandmark } from "@mediapipe/tasks-vision";

const TASKS_VERSION = "1.5.0"; // keep in sync with package.json
const WASM_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${TASKS_VERSION}/wasm`;
const MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// Landmark indices in the 478-point face mesh
export const LM = {
  noseTip: 1,
  rightIris: 468,
  leftIris: 473,
  rightEyeOuter: 33,
  rightEyeInner: 133,
  leftEyeInner: 362,
  leftEyeOuter: 263,
  forehead: 10,
  chin: 152,
} as const;

export class FaceTracker {
  faces: NormalizedLandmark[][] = [];
  ready = false;
  private landmarker: FaceLandmarker | null = null;
  private lastRun = 0;
  private lastVideoTime = -1;

  async init() {
    const { FaceLandmarker, FilesetResolver } = await import("@mediapipe/tasks-vision");
    const fileset = await FilesetResolver.forVisionTasks(WASM_URL);
    const make = (delegate: "GPU" | "CPU") =>
      FaceLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate },
        runningMode: "VIDEO",
        numFaces: 4,
        minFaceDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    try {
      this.landmarker = await make("GPU");
    } catch {
      this.landmarker = await make("CPU");
    }
    this.ready = true;
  }

  /** Runs detection about 15 times a second to keep phones cool. */
  update(video: HTMLVideoElement, now: number) {
    if (!this.landmarker || video.readyState < 2 || !video.videoWidth) return;
    if (now - this.lastRun < 66 || video.currentTime === this.lastVideoTime) return;
    this.lastRun = now;
    this.lastVideoTime = video.currentTime;
    try {
      this.faces = this.landmarker.detectForVideo(video, now).faceLandmarks;
    } catch {
      this.faces = [];
    }
  }

  dispose() {
    this.landmarker?.close();
    this.landmarker = null;
    this.ready = false;
  }
}
