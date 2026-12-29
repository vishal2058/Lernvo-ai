// The laptop's screen in the banner. Nothing here is a recording: a small neural network
// (2 inputs, two layers of 16, 1 output) really learns to separate two groups of points while you watch.

const H = 16;
const POINTS = 220;
export const GX = 56, GY = 40;
export const EPOCHS = 400;
export type Shape = "spiral" | "moons" | "rings";
const SHAPES: Shape[] = ["spiral", "moons", "rings"];

/** One layer of weights with its Adam memory. */
class Layer {
  w: Float32Array; g: Float32Array; m: Float32Array; v: Float32Array;
  constructor(public from: number, public to: number, rnd: () => number) {
    const n = (from + 1) * to;
    this.w = Float32Array.from({ length: n }, (_, i) => (i % (from + 1) === from ? 0 : (rnd() * 2 - 1) * Math.sqrt(6 / (from + to))) * (from === 2 ? 1.7 : 1));
    this.g = new Float32Array(n);
    this.m = new Float32Array(n);
    this.v = new Float32Array(n);
  }
  run(x: Float32Array, out: Float32Array, tanh: boolean) {
    const { w, from, to } = this;
    for (let j = 0, k = 0; j < to; j++) {
      let s = 0;
      for (let i = 0; i < from; i++) s += w[k++] * x[i];
      s += w[k++];
      out[j] = tanh ? Math.tanh(s) : s;
    }
  }
  /** Adds the slope for one point and passes the error back. */
  learn(x: Float32Array, err: Float32Array, back: Float32Array | null) {
    const { w, g, from, to } = this;
    back?.fill(0);
    for (let j = 0, k = 0; j < to; j++) {
      const e = err[j];
      for (let i = 0; i < from; i++, k++) {
        g[k] += e * x[i];
        if (back) back[i] += e * w[k];
      }
      g[k++] += e;
    }
  }
  adam(lr: number, t: number, n: number) {
    const a = 1 - 0.9 ** t, b = 1 - 0.999 ** t;
    for (let k = 0; k < this.w.length; k++) {
      const g = this.g[k] / n;
      this.m[k] = 0.9 * this.m[k] + 0.1 * g;
      this.v[k] = 0.999 * this.v[k] + 0.001 * g * g;
      this.w[k] -= (lr * (this.m[k] / a)) / (Math.sqrt(this.v[k] / b) + 1e-8);
      this.g[k] = 0;
    }
  }
}

export class Trainer {
  shape: Shape;
  epoch = 0;
  accuracy = 0;
  losses: number[] = [];
  x = new Float32Array(POINTS * 2);
  y = new Uint8Array(POINTS);
  map = new Float32Array(GX * GY);
  private l1: Layer; private l2: Layer; private l3: Layer;
  private a = new Float32Array(H); private b = new Float32Array(H); private o = new Float32Array(1);
  private ea = new Float32Array(H); private eb = new Float32Array(H); private eo = new Float32Array(1);
  private p = new Float32Array(2);
  constructor(run: number) {
    let seed = run * 9973 + 4211;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const noise = (s: number) => (rnd() + rnd() + rnd() - 1.5) * s;
    this.shape = SHAPES[run % 3];
    for (let i = 0; i < POINTS; i++) {
      const c = i % 2, u = (i >> 1) / (POINTS / 2);
      let px: number, py: number;
      if (this.shape === "spiral") {
        const r = 0.1 + u * 0.82, t = u * 6.6 + c * Math.PI;
        px = Math.cos(t) * r + noise(0.05);
        py = Math.sin(t) * r + noise(0.05);
      } else if (this.shape === "moons") {
        const t = u * Math.PI;
        px = (c ? 0.32 - Math.cos(t) * 0.56 : -0.32 + Math.cos(t) * 0.56) + noise(0.1);
        py = (c ? 0.24 - Math.sin(t) * 0.7 : -0.24 + Math.sin(t) * 0.7) + noise(0.1);
      } else {
        const t = u * 6.283, r = c ? 0.78 : 0.3;
        px = Math.cos(t) * r + noise(0.17);
        py = Math.sin(t) * r + noise(0.17);
      }
      this.x[i * 2] = px;
      this.x[i * 2 + 1] = py;
      this.y[i] = c;
    }
    this.l1 = new Layer(2, H, rnd);
    this.l2 = new Layer(H, H, rnd);
    this.l3 = new Layer(H, 1, rnd);
    this.look();
  }
  private see(px: number, py: number) {
    this.p[0] = px * 2.2;
    this.p[1] = py * 2.2;
    this.l1.run(this.p, this.a, true);
    this.l2.run(this.a, this.b, true);
    this.l3.run(this.b, this.o, false);
    return 1 / (1 + Math.exp(-this.o[0]));
  }
  /** One epoch: every point once, then the weights move. */
  step() {
    let loss = 0, right = 0;
    for (let i = 0; i < POINTS; i++) {
      const y = this.y[i], q = this.see(this.x[i * 2], this.x[i * 2 + 1]);
      loss -= Math.log(Math.max(1e-7, y ? q : 1 - q));
      if (q > 0.5 === !!y) right++;
      this.eo[0] = q - y;
      this.l3.learn(this.b, this.eo, this.eb);
      for (let j = 0; j < H; j++) this.eb[j] *= 1 - this.b[j] ** 2;
      this.l2.learn(this.a, this.eb, this.ea);
      for (let j = 0; j < H; j++) this.ea[j] *= 1 - this.a[j] ** 2;
      this.l1.learn(this.p, this.ea, null);
    }
    this.epoch++;
    for (const l of [this.l1, this.l2, this.l3]) l.adam(0.0045, this.epoch, POINTS);
    this.losses.push(loss / POINTS);
    this.accuracy = right / POINTS;
  }
  /** What the network would answer at every place on the map. */
  look() {
    for (let j = 0, k = 0; j < GY; j++) for (let i = 0; i < GX; i++) this.map[k++] = this.see(((i + 0.5) / GX) * 2.8 - 1.4, ((j + 0.5) / GY) * 2 - 1);
  }
}

// ------------------------------------------------------------ drawing
export const W = 1120, HH = 700;
const MONO = 'ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace';
const SANS = '"Figtree", system-ui, sans-serif';
const C = { bg: "#0b0e14", side: "#0f131b", line: "#1e2532", dim: "#6d7a90", text: "#d5dceb", key: "#ff9d76", fn: "#7cc4ff", str: "#a5d6a0", num: "#f2c46d", blue: "#4c9dff", amber: "#ffab4a", green: "#5fd39a" };
type Bit = [text: string, color?: string];
const CODE: Bit[][] = [
  [["import ", C.key], ["torch"]],
  [["from ", C.key], ["torch "], ["import ", C.key], ["nn, optim"]],
  [["from ", C.key], ["data "], ["import ", C.key], ["X, y"]],
  [],
  [["model = nn."], ["Sequential", C.fn], ["("]],
  [["    nn."], ["Linear", C.fn], ["("], ["2", C.num], [", "], ["16", C.num], ["), nn."], ["Tanh", C.fn], ["(),"]],
  [["    nn."], ["Linear", C.fn], ["("], ["16", C.num], [", "], ["16", C.num], ["), nn."], ["Tanh", C.fn], ["(),"]],
  [["    nn."], ["Linear", C.fn], ["("], ["16", C.num], [", "], ["1", C.num], ["))"]],
  [["bce = nn."], ["BCEWithLogitsLoss", C.fn], ["()"]],
  [["opt = optim."], ["Adam", C.fn], ["(model."], ["parameters", C.fn], ["())"]],
  [],
  [["for ", C.key], ["epoch "], ["in ", C.key], ["range", C.fn], ["("], [String(EPOCHS), C.num], ["):"]],
  [["    loss = "], ["bce", C.fn], ["("], ["model", C.fn], ["(X), y)"]],
  [["    opt."], ["zero_grad", C.fn], ["()"]],
  [["    loss."], ["backward", C.fn], ["()"]],
  [["    opt."], ["step", C.fn], ["()"]],
];
/** Cold blue for one group, warm amber for the other, near black where the network is unsure. */
function tint(q: number, d: Uint8ClampedArray, k: number) {
  const s = Math.min(1, Math.abs(q - 0.5) * 2) ** 0.8;
  const [r, g, b] = q > 0.5 ? [196, 104, 26] : [26, 92, 206];
  d[k] = 14 + (r - 14) * s;
  d[k + 1] = 18 + (g - 18) * s;
  d[k + 2] = 28 + (b - 28) * s;
  d[k + 3] = 255;
}

export class Screen {
  private g: CanvasRenderingContext2D;
  private small = document.createElement("canvas");
  private sg: CanvasRenderingContext2D;
  private img: ImageData;
  constructor(canvas: HTMLCanvasElement, private simple: boolean, sharp = 1) {
    // as many dots as the eye can see, no more: shrinking a big picture makes thin letters flicker
    canvas.width = Math.round(W * sharp);
    canvas.height = Math.round(HH * sharp);
    this.g = canvas.getContext("2d", { alpha: false })!;
    this.g.scale(canvas.width / W, canvas.height / HH);
    this.small.width = GX;
    this.small.height = GY;
    this.sg = this.small.getContext("2d")!;
    this.img = this.sg.createImageData(GX, GY);
  }
  private text(s: string, x: number, y: number, size: number, color: string, font = MONO, weight = 500, align: CanvasTextAlign = "left") {
    const g = this.g;
    g.font = `${weight} ${size}px ${font}`;
    g.fillStyle = color;
    g.textAlign = align;
    g.fillText(s, x, y);
    return g.measureText(s).width;
  }
  private field(t: Trainer, x: number, y: number, w: number, h: number, dot: number) {
    const g = this.g;
    for (let k = 0; k < t.map.length; k++) tint(t.map[k], this.img.data, k * 4);
    this.sg.putImageData(this.img, 0, 0);
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 10);
    g.clip();
    g.imageSmoothingQuality = "high";
    g.drawImage(this.small, x, y, w, h);
    for (let i = 0; i < POINTS; i++) {
      g.beginPath();
      g.arc(x + ((t.x[i * 2] + 1.4) / 2.8) * w, y + ((t.x[i * 2 + 1] + 1) / 2) * h, dot, 0, 7);
      g.fillStyle = t.y[i] ? "#ffd9a8" : "#b9dcff";
      g.fill();
      g.lineWidth = dot * 0.36;
      g.strokeStyle = "rgba(6,9,16,.75)";
      g.stroke();
    }
    g.restore();
  }
  private curve(t: Trainer, x: number, y: number, w: number, h: number, thick: number) {
    const g = this.g, n = t.losses.length;
    if (n < 2) return;
    const top = 0.8;
    const at = (i: number) => [x + (i / EPOCHS) * w, y + h - Math.min(1, t.losses[i] / top) * h] as const;
    const path = new Path2D();
    for (let i = 0; i < n; i += Math.max(1, Math.floor(n / 180))) path.lineTo(...at(i));
    const [ex, ey] = at(n - 1);
    path.lineTo(ex, ey);
    const fill = new Path2D(path);
    fill.lineTo(ex, y + h);
    fill.lineTo(x, y + h);
    const f = g.createLinearGradient(0, y, 0, y + h);
    f.addColorStop(0, "rgba(76,157,255,.34)");
    f.addColorStop(1, "rgba(76,157,255,0)");
    g.fillStyle = f;
    g.fill(fill);
    g.strokeStyle = C.blue;
    g.lineWidth = thick;
    g.lineJoin = "round";
    g.stroke(path);
    g.fillStyle = "#fff";
    g.beginPath();
    g.arc(ex, ey, thick * 1.5, 0, 7);
    g.fill();
  }
  draw(t: Trainer, typed: number, blink: boolean) {
    const g = this.g;
    g.fillStyle = C.bg;
    g.fillRect(0, 0, W, HH);
    const loss = t.losses.at(-1) ?? 0.693;
    if (this.simple) {
      // phones: only the picture, large enough to read
      this.field(t, 0, 0, W, HH, 13);
      g.fillStyle = "rgba(8,11,18,.82)";
      g.beginPath();
      g.roundRect(34, HH - 214, W - 68, 180, 22);
      g.fill();
      this.curve(t, 64, HH - 188, 560, 128, 8);
      this.text(`${Math.round(t.accuracy * 100)}%`, W - 70, HH - 92, 112, "#fff", SANS, 700, "right");
      return;
    }
    // window bar
    g.fillStyle = C.side;
    g.fillRect(0, 0, W, 46);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(26 + i * 22, 23, 6.5, 0, 7);
      g.fill();
    });
    g.fillStyle = C.bg;
    g.fillRect(110, 0, 150, 46);
    g.fillStyle = C.blue;
    g.fillRect(110, 0, 150, 2.5);
    this.text("train.py", 132, 29, 17, C.text);
    this.text("data.py", 288, 29, 17, C.dim);
    const live = t.epoch > 0 && t.epoch < EPOCHS;
    g.fillStyle = live ? C.green : C.dim;
    g.globalAlpha = live && blink ? 0.45 : 1;
    g.beginPath();
    g.arc(W - 118, 23, 5, 0, 7);
    g.fill();
    g.globalAlpha = 1;
    this.text(live ? "Training" : t.epoch ? "Finished" : "Ready", W - 104, 29, 17, live ? C.green : C.dim, SANS, 600);

    // code, typed in one letter at a time
    let left = typed;
    CODE.forEach((bits, i) => {
      const y = 82 + i * 26.4;
      if (left > 0 || i === 0) this.text(String(i + 1), 46, y, 16, "#435066", MONO, 500, "right");
      let x = 66;
      for (const [s, c] of bits) {
        const part = s.slice(0, Math.max(0, left));
        left -= s.length;
        x += this.text(part, x, y, 18, c ?? C.text);
      }
      if (!bits.length) left--;
      if (left < 0 && left > -40 && blink === false && typed < CODE_LENGTH && x > 66) {
        g.fillStyle = C.blue;
        g.fillRect(x + 1, y - 16, 2.5, 21);
        left = -999;
      }
    });

    // terminal
    g.fillStyle = C.side;
    g.fillRect(0, 496, 560, HH - 496);
    g.fillStyle = C.line;
    g.fillRect(0, 496, 560, 1.5);
    g.fillRect(560, 46, 1.5, HH - 46);
    this.text("Terminal", 24, 526, 15, C.dim, SANS, 600);
    if (typed >= CODE_LENGTH) {
      this.text("$ ", 24, 556, 17, C.green);
      this.text("python train.py", 46, 556, 17, C.text);
      const last = Math.floor(t.epoch / 50);
      for (let k = 0; k < 4; k++) {
        const e = (Math.max(0, last - 3) + k) * 50;
        if (e > t.epoch || !t.losses[e]) continue;
        const y = 586 + k * 28;
        this.text(`epoch ${String(e).padStart(3)}`, 24, y, 17, C.dim);
        this.text(`loss ${t.losses[e].toFixed(4)}`, 162, y, 17, C.text);
        g.fillStyle = "#1c2636";
        g.fillRect(320, y - 9, 214, 6);
        g.fillStyle = C.blue;
        g.fillRect(320, y - 9, 214 * Math.min(1, t.losses[e] / 0.75), 6);
      }
    }

    // right side: the decision map and the loss
    this.text("Decision map", 588, 82, 16, C.text, SANS, 600);
    this.text(t.shape === "spiral" ? "Two spirals" : t.shape === "moons" ? "Two moons" : "Two rings", W - 28, 82, 16, C.dim, SANS, 500, "right");
    this.field(t, 588, 98, W - 616, 330, 5);
    this.text("Loss", 588, 470, 16, C.dim, SANS, 600);
    this.text(loss.toFixed(3), 588, 506, 32, C.text, SANS, 700);
    this.text("Accuracy", 740, 470, 16, C.dim, SANS, 600);
    this.text(`${(t.accuracy * 100).toFixed(1)}%`, 740, 506, 32, t.accuracy > 0.98 ? C.green : C.text, SANS, 700);
    this.text("Epoch", W - 28, 470, 16, C.dim, SANS, 600, "right");
    this.text(String(t.epoch), W - 28, 506, 32, C.text, SANS, 700, "right");
    g.strokeStyle = C.line;
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(588, 534 + i * 46);
      g.lineTo(W - 28, 534 + i * 46);
      g.stroke();
    }
    this.curve(t, 588, 534, W - 616, 138, 3.500);
  }
}
export const CODE_LENGTH = CODE.reduce((n, l) => n + Math.max(1, l.reduce((s, [x]) => s + x.length, 0)), 0);
