// Lernvo Racer — game logic and drawing (no React here).
// The game runs in a fixed 400×700 world that is scaled to fit the screen.

export const W = 400;
export const H = 700;
const ROAD_L = 40;
const ROAD_R = 360;
const LANES = 4;
const LANE_W = (ROAD_R - ROAD_L) / LANES;
const CAR_W = 44;
const CAR_H = 80;
const PLAYER_Y = H - 150;

const ENEMY_COLORS = [
  ["#f472b6", "#9d174d"], // pink
  ["#fbbf24", "#92400e"], // amber
  ["#94a3b8", "#334155"], // slate
  ["#34d399", "#065f46"], // green
  ["#f87171", "#7f1d1d"], // red
];

type Enemy = { x: number; y: number; speed: number; color: string[] };
type Orb = { x: number; y: number; t: number };
type Particle = { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string };
type Float = { x: number; y: number; text: string; life: number };

export type Phase = "ready" | "playing" | "paused" | "over";

export type HudState = { score: number; level: number; orbs: number; phase: Phase };

export class Game {
  phase: Phase = "ready";
  px = W / 2; // player centre x
  pvx = 0;
  tilt = 0;
  left = false;
  right = false;
  targetX: number | null = null; // touch steering target
  speed = 340; // road speed, px/s
  distance = 0;
  orbs = 0;
  score = 0;
  level = 1;
  enemies: Enemy[] = [];
  orbList: Orb[] = [];
  particles: Particle[] = [];
  floats: Float[] = [];
  spawnTimer = 0;
  orbTimer = 1.5;
  roadOffset = 0;
  shake = 0;
  levelBanner = 0;
  time = 0;
  stars: { x: number; y: number; s: number }[] = [];

  constructor() {
    for (let i = 0; i < 40; i++) {
      const side = i % 2 === 0;
      this.stars.push({
        x: side ? Math.random() * (ROAD_L - 6) : ROAD_R + 6 + Math.random() * (W - ROAD_R - 6),
        y: Math.random() * H,
        s: 0.4 + Math.random() * 1.2,
      });
    }
  }

  reset() {
    this.px = W / 2;
    this.pvx = 0;
    this.tilt = 0;
    this.speed = 340;
    this.distance = 0;
    this.orbs = 0;
    this.score = 0;
    this.level = 1;
    this.enemies = [];
    this.orbList = [];
    this.particles = [];
    this.floats = [];
    this.spawnTimer = 0.6;
    this.orbTimer = 1.5;
    this.shake = 0;
    this.levelBanner = 0;
    this.targetX = null;
  }

  start() {
    this.reset();
    this.phase = "playing";
  }

  hud(): HudState {
    return { score: this.score, level: this.level, orbs: this.orbs, phase: this.phase };
  }

  update(dt: number) {
    this.time += dt;
    // Background keeps moving slowly on menus so the screen feels alive.
    const moving = this.phase === "playing";
    const roadSpeed = moving ? this.speed : this.phase === "paused" ? 0 : 160;
    this.roadOffset = (this.roadOffset + roadSpeed * dt) % 60;
    for (const s of this.stars) {
      s.y += roadSpeed * dt * s.s * 0.6;
      if (s.y > H) s.y -= H;
    }
    this.updateParticles(dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 30);
    if (!moving) return;

    // Steering: keyboard/buttons push left/right; touch drags towards a target x.
    let steer = (this.right ? 1 : 0) - (this.left ? 1 : 0);
    if (this.targetX !== null && steer === 0) {
      const diff = this.targetX - this.px;
      steer = Math.abs(diff) < 4 ? 0 : Math.max(-1, Math.min(1, diff / 40));
    }
    const accel = 2600;
    this.pvx += steer * accel * dt;
    this.pvx *= Math.pow(0.0009, dt); // friction
    this.pvx = Math.max(-520, Math.min(520, this.pvx));
    this.px += this.pvx * dt;
    const minX = ROAD_L + CAR_W / 2 + 4;
    const maxX = ROAD_R - CAR_W / 2 - 4;
    if (this.px < minX) { this.px = minX; this.pvx = 0; }
    if (this.px > maxX) { this.px = maxX; this.pvx = 0; }
    this.tilt += ((this.pvx / 520) * 0.18 - this.tilt) * Math.min(1, dt * 10);

    // Speed and score
    this.speed = Math.min(900, this.speed + 9 * dt);
    this.distance += this.speed * dt;
    this.score = Math.floor(this.distance / 12) + this.orbs * 50;
    const newLevel = Math.floor(this.score / 600) + 1;
    if (newLevel > this.level) {
      this.level = newLevel;
      this.levelBanner = 2.2;
    }
    if (this.levelBanner > 0) this.levelBanner -= dt;

    // Exhaust sparks
    if (Math.random() < 0.6) {
      this.particles.push({
        x: this.px + (Math.random() - 0.5) * 18,
        y: PLAYER_Y + CAR_H / 2 + 2,
        vx: (Math.random() - 0.5) * 30,
        vy: 120 + Math.random() * 80,
        life: 0.35,
        max: 0.35,
        color: Math.random() < 0.5 ? "#22d3ee" : "#a78bfa",
      });
    }

    // Traffic
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnRow();
      const gap = Math.max(0.42, 1.15 - this.level * 0.08);
      this.spawnTimer = gap * (0.8 + Math.random() * 0.5) * (420 / this.speed) * 1.6;
    }
    for (const e of this.enemies) e.y += (this.speed - e.speed) * dt;
    this.enemies = this.enemies.filter((e) => e.y < H + CAR_H);

    // Knowledge orbs
    this.orbTimer -= dt;
    if (this.orbTimer <= 0) {
      this.spawnOrb();
      this.orbTimer = 1.2 + Math.random() * 1.6;
    }
    for (const o of this.orbList) {
      o.y += this.speed * dt;
      o.t += dt;
    }

    // Collisions
    const pl = { x: this.px - CAR_W / 2 + 6, y: PLAYER_Y - CAR_H / 2 + 8, w: CAR_W - 12, h: CAR_H - 14 };
    for (const e of this.enemies) {
      const er = { x: e.x - CAR_W / 2 + 6, y: e.y - CAR_H / 2 + 8, w: CAR_W - 12, h: CAR_H - 14 };
      if (pl.x < er.x + er.w && pl.x + pl.w > er.x && pl.y < er.y + er.h && pl.y + pl.h > er.y) {
        this.crash();
        return;
      }
    }
    this.orbList = this.orbList.filter((o) => {
      const dx = o.x - this.px;
      const dy = o.y - PLAYER_Y;
      if (Math.abs(dx) < 34 && Math.abs(dy) < 50) {
        this.orbs += 1;
        this.floats.push({ x: o.x, y: o.y - 20, text: "+50 XP", life: 0.9 });
        this.burst(o.x, o.y, 14, ["#67e8f9", "#c4b5fd", "#ffffff"], 160);
        return false;
      }
      return o.y < H + 40;
    });
    for (const f of this.floats) { f.life -= dt; f.y -= 50 * dt; }
    this.floats = this.floats.filter((f) => f.life > 0);
  }

  laneX(lane: number) {
    return ROAD_L + LANE_W * lane + LANE_W / 2;
  }

  spawnRow() {
    // Block 1 lane, sometimes 2 — never all of them.
    const count = this.level >= 3 && Math.random() < 0.35 ? 2 : 1;
    const lanes = [0, 1, 2, 3].sort(() => Math.random() - 0.5).slice(0, count);
    for (const lane of lanes) {
      // Don't stack a car on top of one that just spawned in the same lane.
      if (this.enemies.some((e) => Math.abs(e.x - this.laneX(lane)) < 2 && e.y < CAR_H * 1.6)) continue;
      this.enemies.push({
        x: this.laneX(lane),
        y: -CAR_H,
        speed: 90 + Math.random() * 120,
        color: ENEMY_COLORS[Math.floor(Math.random() * ENEMY_COLORS.length)],
      });
    }
  }

  spawnOrb() {
    const lane = Math.floor(Math.random() * LANES);
    const x = this.laneX(lane);
    if (this.enemies.some((e) => Math.abs(e.x - x) < 2 && e.y < 160)) return;
    this.orbList.push({ x, y: -30, t: 0 });
  }

  crash() {
    this.phase = "over";
    this.shake = 14;
    this.burst(this.px, PLAYER_Y, 46, ["#a78bfa", "#22d3ee", "#f472b6", "#ffffff"], 340);
  }

  burst(x: number, y: number, n: number, colors: string[], power: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = power * (0.3 + Math.random() * 0.7);
      const life = 0.5 + Math.random() * 0.6;
      this.particles.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, max: life,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  updateParticles(dt: number) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.96;
      p.vy *= 0.96;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
  }

  // ---------------- Drawing ----------------

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    if (this.shake > 0) ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);

    // Sky / sides
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#120a2a");
    bg.addColorStop(1, "#07060f");
    ctx.fillStyle = bg;
    ctx.fillRect(-20, -20, W + 40, H + 40);

    // Side grid
    ctx.strokeStyle = "rgba(124,58,237,0.16)";
    ctx.lineWidth = 1;
    for (let y = -60 + this.roadOffset; y < H; y += 30) {
      ctx.beginPath();
      ctx.moveTo(0, y); ctx.lineTo(ROAD_L - 8, y);
      ctx.moveTo(ROAD_R + 8, y); ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (const s of this.stars) {
      ctx.fillStyle = `rgba(196,181,253,${0.25 + s.s * 0.35})`;
      ctx.fillRect(s.x, s.y, s.s * 1.6, s.s * 1.6);
    }

    // Road
    ctx.fillStyle = "#0e0c1d";
    ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H);
    const sheen = ctx.createLinearGradient(ROAD_L, 0, ROAD_R, 0);
    sheen.addColorStop(0, "rgba(124,58,237,0.10)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.02)");
    sheen.addColorStop(1, "rgba(6,182,212,0.10)");
    ctx.fillStyle = sheen;
    ctx.fillRect(ROAD_L, 0, ROAD_R - ROAD_L, H);

    // Neon edges
    ctx.save();
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.shadowColor = "#7c3aed";
    ctx.strokeStyle = "#8b5cf6";
    ctx.beginPath(); ctx.moveTo(ROAD_L, 0); ctx.lineTo(ROAD_L, H); ctx.stroke();
    ctx.shadowColor = "#06b6d4";
    ctx.strokeStyle = "#22d3ee";
    ctx.beginPath(); ctx.moveTo(ROAD_R, 0); ctx.lineTo(ROAD_R, H); ctx.stroke();
    ctx.restore();

    // Lane dashes
    ctx.fillStyle = "rgba(165,180,252,0.35)";
    for (let l = 1; l < LANES; l++) {
      const x = ROAD_L + LANE_W * l - 2;
      for (let y = -60 + this.roadOffset; y < H; y += 60) ctx.fillRect(x, y, 4, 30);
    }

    // Speed lines at high speed
    if (this.phase === "playing" && this.speed > 520) {
      const a = Math.min(0.35, (this.speed - 520) / 900);
      ctx.strokeStyle = `rgba(255,255,255,${a})`;
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const x = ROAD_L + 10 + ((i * 53 + this.time * 900) % (ROAD_R - ROAD_L - 20));
        const y = (i * 131 + this.time * 1400) % H;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 40); ctx.stroke();
      }
    }

    for (const o of this.orbList) this.drawOrb(ctx, o);
    for (const e of this.enemies) this.drawCar(ctx, e.x, e.y, e.color[0], e.color[1], false, 0);
    if (this.phase !== "over") this.drawCar(ctx, this.px, PLAYER_Y, "", "", true, this.tilt);

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    }
    ctx.globalAlpha = 1;

    // Floating "+50 XP"
    ctx.font = "700 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    for (const f of this.floats) {
      ctx.globalAlpha = Math.min(1, f.life * 2);
      ctx.fillStyle = "#67e8f9";
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;

    // Level up banner
    if (this.levelBanner > 0 && this.phase === "playing") {
      const a = Math.min(1, this.levelBanner * 2);
      ctx.globalAlpha = a;
      ctx.fillStyle = "rgba(7,6,15,0.7)";
      roundRect(ctx, W / 2 - 120, 150, 240, 64, 18);
      ctx.fill();
      ctx.font = "800 26px system-ui, sans-serif";
      const g = ctx.createLinearGradient(W / 2 - 100, 0, W / 2 + 100, 0);
      g.addColorStop(0, "#c4b5fd");
      g.addColorStop(1, "#67e8f9");
      ctx.fillStyle = g;
      ctx.fillText(`LEVEL ${this.level}`, W / 2, 182);
      ctx.font = "500 13px system-ui, sans-serif";
      ctx.fillStyle = "#a9a3c9";
      ctx.fillText("Learning faster! 🚀", W / 2, 203);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawOrb(ctx: CanvasRenderingContext2D, o: Orb) {
    const pulse = 1 + Math.sin(o.t * 6) * 0.12;
    const r = 14 * pulse;
    ctx.save();
    ctx.translate(o.x, o.y);
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 2.2);
    g.addColorStop(0, "rgba(103,232,249,0.9)");
    g.addColorStop(0.4, "rgba(139,92,246,0.45)");
    g.addColorStop(1, "rgba(139,92,246,0)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.rotate(o.t * 2);
    ctx.fillStyle = "#ffffff";
    star(ctx, 0, 0, r * 0.95);
    ctx.restore();
  }

  drawCar(ctx: CanvasRenderingContext2D, x: number, y: number, c1: string, c2: string, player: boolean, tilt: number) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    const w = CAR_W, h = CAR_H;

    // Glow under the player
    if (player) {
      ctx.save();
      ctx.shadowColor = "#8b5cf6";
      ctx.shadowBlur = 28;
      ctx.fillStyle = "rgba(139,92,246,0.35)";
      roundRect(ctx, -w / 2, -h / 2, w, h, 12);
      ctx.fill();
      ctx.restore();
    }

    // Wheels
    ctx.fillStyle = "#05040a";
    for (const [wx, wy] of [[-w / 2 - 3, -h / 2 + 12], [w / 2 - 4, -h / 2 + 12], [-w / 2 - 3, h / 2 - 26], [w / 2 - 4, h / 2 - 26]]) {
      roundRect(ctx, wx, wy, 7, 16, 3);
      ctx.fill();
    }

    // Body
    const body = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    if (player) {
      body.addColorStop(0, "#7c3aed");
      body.addColorStop(1, "#06b6d4");
    } else {
      body.addColorStop(0, c1);
      body.addColorStop(1, c2);
    }
    ctx.fillStyle = body;
    roundRect(ctx, -w / 2, -h / 2, w, h, 12);
    ctx.fill();

    // Windshields
    ctx.fillStyle = "rgba(10,8,25,0.85)";
    roundRect(ctx, -w / 2 + 7, player ? -h / 2 + 14 : h / 2 - 30, w - 14, 16, 5);
    ctx.fill();
    roundRect(ctx, -w / 2 + 8, player ? h / 2 - 24 : -h / 2 + 12, w - 16, 11, 4);
    ctx.fill();

    if (player) {
      // Roof with the Lernvo "L"
      ctx.fillStyle = "rgba(255,255,255,0.14)";
      roundRect(ctx, -w / 2 + 8, -h / 2 + 33, w - 16, 20, 5);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "800 16px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("L", -1, -h / 2 + 44);
      star(ctx, 8, -h / 2 + 38, 3);
      // Headlights
      ctx.save();
      ctx.shadowColor = "#67e8f9";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#e0f2fe";
      roundRect(ctx, -w / 2 + 5, -h / 2 + 2, 9, 4, 2); ctx.fill();
      roundRect(ctx, w / 2 - 14, -h / 2 + 2, 9, 4, 2); ctx.fill();
      ctx.restore();
    } else {
      // Tail lights (traffic faces away from us)
      ctx.save();
      ctx.shadowColor = "#f43f5e";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#fb7185";
      roundRect(ctx, -w / 2 + 5, h / 2 - 6, 9, 4, 2); ctx.fill();
      roundRect(ctx, w / 2 - 14, h / 2 - 6, 9, 4, 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.lineTo(x + r * 0.28, y - r * 0.28);
  ctx.lineTo(x + r, y);
  ctx.lineTo(x + r * 0.28, y + r * 0.28);
  ctx.lineTo(x, y + r);
  ctx.lineTo(x - r * 0.28, y + r * 0.28);
  ctx.lineTo(x - r, y);
  ctx.lineTo(x - r * 0.28, y - r * 0.28);
  ctx.closePath();
  ctx.fill();
}
