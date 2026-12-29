import { LEVELS, missing, timeFor, type CodeTask } from "./levels";
import { loadProgress, saveProgress, type Progress } from "./progress";
import { isBoss } from "./worlds";
import { PythonRunner, type PyStatus, type Result } from "./python";
import type { Cue, JailScene, Region } from "./scene";
import { Sound } from "./sound";

export const GUEST_LEVELS = 3;
export const HEARTS = 3;
export const PRICE = { hint: 20, freeze: 30, heart: 40 };
export type Power = keyof typeof PRICE;
const ICE = 20;
export type Line = { t: string; c?: "ok" | "bad" | "dim" | "warn" };
export type Phase = "lobby" | "play" | "paused" | "leaving" | "won" | "falling" | "caught";
export type State = {
  phase: Phase;
  level: number;
  at: number;
  solved: number;
  left: number;
  total: number;
  busy: boolean;
  /** options already tried and wrong in this multiple-choice question */
  tried: number[];
  picked: boolean;
  code: string;
  log: Line[];
  mistakes: number;
  showAnswer: boolean;
  stars: number;
  stamp: "" | "scan" | "ok" | "bad";
  py: PyStatus;
  progress: Progress;
  touch: boolean;
  hearts: number;
  /** seconds the zombies stay frozen */
  ice: number;
  /** coins won on the last escape, and whether it was the first time */
  won: { coins: number; first: boolean };
  outOf: "time" | "hearts";
  /** goes up each time a zombie draws blood */
  hurt: number;
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const clip = (s: string, n = 90) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** All the rules of the game. React only draws `state` and calls these methods. */
export class HackersGame {
  state: State;
  private scene: JailScene | null = null;
  sound = new Sound();
  private onCleared: ((level: number) => void) | null = null;
  private py = new PythonRunner((s) => this.set({ py: s }));
  private subs = new Set<() => void>();
  private timer = 0;
  private last = 0;
  private run = 0;
  private drafts = new Map<string, string>();
  private wrongHere = 0;

  constructor(private uid: string | undefined, touch: boolean) {
    const progress = loadProgress(uid);
    this.sound.muted = progress.mute;
    this.state = {
      phase: "lobby", level: Math.min(progress.open, 100), at: 0, solved: 0, left: 1, total: 1, busy: false, tried: [], picked: false,
      code: "", log: [], mistakes: 0, showAnswer: false, stars: 0, stamp: "", py: "loading", progress, touch, hearts: HEARTS, ice: 0, won: { coins: 0, first: false }, outOf: "time", hurt: 0,
    };
  }
  subscribe = (f: () => void) => {
    this.subs.add(f);
    return () => {
      this.subs.delete(f);
    };
  };
  snapshot = () => this.state;
  private set(p: Partial<State>) {
    this.state = { ...this.state, ...p };
    this.subs.forEach((f) => f());
  }

  attach(scene: JailScene | null) {
    this.scene = scene;
    if (scene) scene.onCue = this.cue;
    scene?.reset();
    scene?.setSolved(this.state.solved);
    void scene?.setLevel(this.state.level);
  }
  private cue = (c: Cue) => {
    this.sound[c]();
    if (c === "slash" || c === "bite") {
      navigator.vibrate?.(c === "bite" ? [90, 40, 160] : 70);
      this.set({ hurt: this.state.hurt + 1 });
    }
  };
  fit(w: number, h: number, region: Region) {
    this.scene?.setSize(w, h, region);
  }
  whenCleared(f: (level: number) => void) {
    this.onCleared = f;
  }

  start() {
    void this.py.load();
    this.last = performance.now();
    this.timer = window.setInterval(this.tick, 100);
    document.addEventListener("visibilitychange", this.hidden);
  }
  stop() {
    this.run++;
    clearInterval(this.timer);
    document.removeEventListener("visibilitychange", this.hidden);
    this.py.dispose();
    this.sound.close();
  }
  retryPython() {
    void this.py.load();
  }
  private hidden = () => {
    if (document.hidden) this.pause();
    this.sound.sleep(document.hidden);
  };

  private tick = () => {
    const now = performance.now();
    const dt = Math.min(0.5, (now - this.last) / 1000);
    this.last = now;
    const s = this.state;
    if (s.phase !== "play") {
      this.sound.relax();
      if (s.phase === "lobby") this.scene?.setThreat(0.28);
      return;
    }
    const near = s.progress.practice ? 0.12 : 1 - s.left / s.total;
    this.scene?.setThreat(near);
    this.sound.danger(near, dt);
    // The clock stops while code is being checked, while Python is still loading for a coding task, and in practice mode.
    if (s.busy || s.progress.practice || (s.py === "loading" && this.task.k === "code")) return;
    if (s.ice > 0) return this.set({ ice: Math.max(0, s.ice - dt) });
    const left = Math.max(0, s.left - dt);
    this.set({ left });
    if (left <= 0) this.fall("time");
  };

  // ---------------------------------------------------------------- moving between screens
  get task() {
    return LEVELS[this.state.level - 1].tasks[Math.min(this.state.at, 3)];
  }
  private key() {
    return `${this.state.level}-${this.state.at}`;
  }
  locked(level: number) {
    return level > this.state.progress.open || (!this.uid && level > GUEST_LEVELS);
  }
  choose(level: number) {
    if (this.locked(level)) return;
    this.set({ level });
    void this.scene?.setLevel(level);
  }
  enter(level = this.state.level) {
    if (this.locked(level)) return;
    this.sound.unlock();
    this.run++;
    this.drafts.clear();
    const total = timeFor(level, LEVELS[level - 1].tasks, this.state.touch);
    void this.scene?.setLevel(level);
    this.scene?.reset();
    this.set({ phase: "play", level, solved: 0, left: total, total, mistakes: 0, hearts: HEARTS, ice: 0, hurt: 0 });
    this.openTask(0);
  }
  private openTask(at: number) {
    this.wrongHere = 0;
    this.set({ at, tried: [], picked: false, busy: false, showAnswer: false, stamp: "", log: [] });
    const t = this.task;
    this.set({ code: t.k === "code" ? this.drafts.get(this.key()) ?? t.start : "" });
  }
  /** After being caught: carry on from the same lock with a fresh clock. */
  again() {
    this.run++;
    const { level, at, solved } = this.state;
    const total = timeFor(level, LEVELS[level - 1].tasks.slice(at), this.state.touch);
    this.scene?.reset();
    this.scene?.setSolved(solved);
    this.set({ phase: "play", left: total, total, hearts: HEARTS, ice: 0, hurt: 0 });
    this.openTask(at);
  }
  next() {
    if (this.state.level < 100 && !this.locked(this.state.level + 1)) this.enter(this.state.level + 1);
    else this.lobby();
  }
  lobby() {
    this.run++;
    this.scene?.reset();
    this.set({ phase: "lobby", busy: false, stamp: "", level: Math.min(this.uid ? this.state.progress.open : Math.min(this.state.progress.open, GUEST_LEVELS), 100) });
  }
  pause() {
    if (this.state.phase === "play" && !this.state.busy) this.set({ phase: "paused" });
  }
  resume() {
    this.sound.unlock();
    if (this.state.phase === "paused") this.set({ phase: "play" });
  }
  setting(p: Partial<Pick<Progress, "mute" | "practice">>) {
    const progress = { ...this.state.progress, ...p };
    saveProgress(progress, this.uid);
    this.sound.setMuted(progress.mute);
    this.set({ progress });
  }

  // ---------------------------------------------------------------- answering
  setCode(code: string) {
    if (this.state.busy || this.state.phase !== "play") return;
    this.sound.key();
    this.scene?.type();
    this.drafts.set(this.key(), code);
    this.set({ code });
  }
  async pick(i: number) {
    const s = this.state;
    const t = this.task;
    if (t.k !== "mcq" || s.phase !== "play" || s.busy || s.picked || s.tried.includes(i) || i >= t.options.length) return;
    this.sound.unlock();
    const id = this.run;
    this.set({ busy: true, stamp: "scan" });
    this.scene?.scanning(true);
    for (let k = 0; k < 4; k++) {
      this.sound.scan(k);
      await wait(90);
    }
    if (id !== this.run) return;
    this.scene?.scanning(false);
    if (i === t.a) {
      this.set({ picked: true, log: [{ t: t.why, c: "ok" }] });
      this.unlockOne();
    } else {
      this.set({ tried: [...s.tried, i], log: [{ t: "Wrong key. Read the code again, one line at a time.", c: "bad" }] });
      this.miss();
    }
  }
  /** Tries the code without any risk: no heart is lost and no lock opens. */
  trial() {
    return this.submit(true);
  }
  async submit(trial = false) {
    const s = this.state;
    const t = this.task;
    if (t.k !== "code" || s.phase !== "play" || s.busy) return;
    this.sound.unlock();
    const code = s.code;
    if (!code.trim()) return this.set({ log: [{ t: "Write some code first.", c: "warn" }] });
    const lack = missing(t, code);
    if (lack) return this.set({ log: [{ t: `Your code must use ${lack} in this task.`, c: "warn" }] });

    const id = this.run;
    this.set({ busy: true, stamp: "scan", log: [{ t: trial ? "$ python main.py" : "$ submit main.py", c: "dim" }] });
    this.scene?.scanning(true);
    const [res] = await Promise.all([this.py.check(code, t), wait(360)]);
    if (id !== this.run) return;
    let k = 0;
    for (const line of report(t, res)) {
      this.sound.scan(k++);
      this.set({ log: [...this.state.log, line] });
      await wait(130);
      if (id !== this.run) return;
    }
    this.scene?.scanning(false);
    if (trial) {
      if (res.ok) this.set({ log: [...this.state.log, { t: "It works. Press Submit to open the lock.", c: "ok" }] });
      this.set({ busy: false, stamp: "" });
    } else if (res.ok) this.unlockOne();
    else if (res.error?.kind === "Offline") this.set({ busy: false, stamp: "" });
    else this.miss();
  }
  private unlockOne() {
    const id = this.run;
    const solved = this.state.solved + 1;
    this.sound.right();
    this.sound.weapon(solved - 1);
    this.scene?.setSolved(solved);
    this.scene?.good();
    navigator.vibrate?.(35);
    this.set({ solved, stamp: "ok", busy: true });
    // Longer pause on a multiple-choice question, so the reason can be read.
    setTimeout(() => {
      if (id !== this.run) return;
      if (solved < 4) this.openTask(this.state.at + 1);
      else this.win();
    }, this.task.k === "mcq" ? 2100 : 1250);
  }
  private miss() {
    const id = this.run;
    const s = this.state;
    this.wrongHere++;
    this.sound.wrong();
    this.scene?.bad(!s.progress.practice);
    navigator.vibrate?.([60, 40, 90]);
    const hearts = s.progress.practice ? s.hearts : s.hearts - 1;
    this.set({ mistakes: s.mistakes + 1, hearts, stamp: "bad", busy: hearts < 1 });
    if (hearts < 1) return void setTimeout(() => id === this.run && this.fall("hearts"), 1000);
    setTimeout(() => id === this.run && this.state.stamp === "bad" && this.set({ stamp: "" }), 900);
    if (this.wrongHere === 2) this.set({ log: [...this.state.log, { t: `Hint: ${LEVELS[s.level - 1].lesson}`, c: "warn" }] });
  }
  // ---------------------------------------------------------------- power-ups
  canUse(p: Power) {
    const s = this.state;
    if (s.phase !== "play" || s.busy || s.progress.coins < PRICE[p]) return false;
    if (p === "heart") return s.hearts < HEARTS && !s.progress.practice;
    if (p === "freeze") return s.ice <= 0 && !s.progress.practice;
    const t = this.task;
    return t.k === "code" ? !!this.nextLine(t) : !s.picked && t.options.length - s.tried.length > 2;
  }
  private nextLine(t: CodeTask) {
    const mine = new Set(this.state.code.split("\n").map((l) => l.replace(/\s/g, "")));
    return t.sol.split("\n").find((l) => l.trim() && !mine.has(l.replace(/\s/g, "")));
  }
  use(p: Power) {
    if (!this.canUse(p)) return;
    const s = this.state;
    const progress = { ...s.progress, coins: s.progress.coins - PRICE[p] };
    saveProgress(progress, this.uid);
    this.sound.power();
    if (p === "heart") this.set({ progress, hearts: s.hearts + 1 });
    else if (p === "freeze") {
      this.scene?.freeze(ICE);
      this.set({ progress, ice: ICE });
    } else {
      const t = this.task;
      if (t.k === "code") this.set({ progress, log: [{ t: `One line you need:\n${this.nextLine(t)}`, c: "warn" }] });
      else {
        const wrong = t.options.map((_, i) => i).filter((i) => i !== t.a && !s.tried.includes(i));
        this.set({ progress, tried: [...s.tried, wrong[Math.floor(Math.random() * wrong.length)]] });
      }
    }
  }
  reveal() {
    this.set({ showAnswer: true });
  }

  private win() {
    const s = this.state;
    const id = this.run;
    const stars = s.mistakes === 0 && (s.progress.practice || s.left > s.total * 0.2) ? 3 : s.mistakes <= 2 ? 2 : 1;
    const old = s.progress;
    const first = !old.stars[s.level];
    const coins = first ? (isBoss(s.level) ? 150 : 50) : 10;
    const progress = { ...old, coins: old.coins + coins, open: Math.max(old.open, Math.min(100, s.level + 1)), stars: { ...old.stars, [s.level]: Math.max(old.stars[s.level] ?? 0, stars) } };
    saveProgress(progress, this.uid);
    this.onCleared?.(s.level);
    this.set({ phase: "leaving", stars, progress, stamp: "", won: { coins, first } });
    this.sound.door();
    this.sound.win();
    const done = () => id === this.run && this.set({ phase: "won" });
    if (this.scene) this.scene.win(done);
    else setTimeout(done, 400);
  }
  private fall(outOf: State["outOf"]) {
    const id = this.run;
    this.set({ phase: "falling", stamp: "", busy: false, ice: 0, outOf });
    this.sound.caught();
        const done = () => id === this.run && this.set({ phase: "caught" });
    if (this.scene) this.scene.caught(done);
    else {
      setTimeout(() => id === this.run && this.cue("bite"), 500);
      setTimeout(done, 1600);
    }
  }
}

function report(t: CodeTask, r: Result): Line[] {
  const out: Line[] = [];
  const fail = (e: NonNullable<Result["error"]>) => out.push({ t: `${e.kind}${e.line ? ` on line ${e.line}` : ""}: ${e.text}`, c: "bad" });
  if (r.error?.kind === "Offline") {
    fail(r.error);
    return out;
  }
  if (r.parsed) out.push({ t: "Reading code: ok", c: "ok" });
  if (t.out === undefined) {
    if (r.out) out.push({ t: clip(`Printed: ${r.out}`, 160), c: "dim" });
    for (const x of r.tests) {
      const call = clip(x.expr);
      if (x.error) {
        out.push({ t: call, c: "bad" });
        fail(x.error);
      } else if (x.ok) out.push({ t: `${call} gives ${clip(x.want)}`, c: "ok" });
      else out.push({ t: `${call} should give ${clip(x.want)}, but gave ${clip(x.got ?? "")}`, c: "bad" });
    }
  } else if (r.parsed) {
    out.push({ t: r.out ? `Your output:\n${clip(r.out, 300)}` : "Your code printed nothing.", c: r.ok ? "ok" : "bad" });
    if (!r.ok && !r.error) out.push({ t: `Needed:\n${t.out}`, c: "warn" });
  }
  if (r.error) fail(r.error);
  return out;
}
