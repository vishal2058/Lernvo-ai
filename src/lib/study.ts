"use client";

import { useSyncExternalStore } from "react";

// A learner's own activity: saved courses, solved questions, focus time, tasks, notes and XP.
// It is kept in this browser, separately for each account.
export type Task = { id: string; text: string; done: boolean };
type Day = { q: number; focus: number; tasks: number };
export type Study = {
  saved: string[];
  solved: string[];
  /** Hackers Lobby levels cleared */
  cells: number[];
  xp: number;
  log: Record<string, Day>;
  tasks: Task[];
  notes: string;
};

const EMPTY: Study = { saved: [], solved: [], cells: [], xp: 0, log: {}, tasks: [], notes: "" };
const NO_DAY: Day = { q: 0, focus: 0, tasks: 0 };
export const GOALS = { q: 5, focus: 25, tasks: 1 };
export const XP = { question: 10, cell: 25, minute: 1, perLevel: 100 };

const key = (uid?: string) => `lernvo-study-${uid ?? "guest"}`;
const cache = new Map<string, Study>();
const listeners = new Set<() => void>();

function read(uid?: string): Study {
  const k = key(uid);
  const hit = cache.get(k);
  if (hit) return hit;
  let value = EMPTY;
  try {
    value = { ...EMPTY, ...(JSON.parse(localStorage.getItem(k) ?? "{}") as Partial<Study>) };
  } catch {
    /* storage blocked or damaged: start fresh for this visit */
  }
  cache.set(k, value);
  return value;
}

function write(uid: string | undefined, next: Study) {
  cache.set(key(uid), next);
  try {
    localStorage.setItem(key(uid), JSON.stringify(next));
  } catch {
    /* storage blocked: kept for this visit only */
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  // Another tab changed something: drop the cached copy and read it again.
  const onStorage = (e: StorageEvent) => {
    if (e.key) cache.delete(e.key);
    else cache.clear();
    cb();
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Local calendar date, as YYYY-MM-DD. */
export function dayKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const bump = (s: Study, change: Partial<Day>): Study["log"] => {
  const today = dayKey();
  const d = s.log[today] ?? NO_DAY;
  return {
    ...s.log,
    [today]: {
      q: d.q + (change.q ?? 0),
      focus: d.focus + (change.focus ?? 0),
      tasks: Math.max(0, d.tasks + (change.tasks ?? 0)),
    },
  };
};

export function useStudy(uid?: string) {
  const s = useSyncExternalStore(subscribe, () => read(uid), () => EMPTY);
  const set = (fn: (s: Study) => Study) => write(uid, fn(read(uid)));
  return {
    ...s,
    toggleSaved: (id: string) =>
      set((v) => ({ ...v, saved: v.saved.includes(id) ? v.saved.filter((x) => x !== id) : [...v.saved, id] })),
    /** Counts a question the first time it is answered correctly. */
    solve: (id: string) =>
      set((v) => (v.solved.includes(id) ? v : { ...v, solved: [...v.solved, id], xp: v.xp + XP.question, log: bump(v, { q: 1 }) })),
    /** Counts a Hackers Lobby level the first time it is cleared: four tasks. */
    clearCell: (level: number) =>
      set((v) => (v.cells.includes(level) ? v : { ...v, cells: [...v.cells, level], xp: v.xp + XP.cell, log: bump(v, { q: 4 }) })),
    addFocus: (minutes: number) =>
      set((v) => ({ ...v, xp: v.xp + minutes * XP.minute, log: bump(v, { focus: minutes }) })),
    addTask: (text: string) =>
      set((v) => ({ ...v, tasks: [{ id: `${Date.now()}-${v.tasks.length}`, text, done: false }, ...v.tasks] })),
    toggleTask: (id: string) =>
      set((v) => {
        const done = !v.tasks.find((t) => t.id === id)?.done;
        return { ...v, tasks: v.tasks.map((t) => (t.id === id ? { ...t, done } : t)), log: bump(v, { tasks: done ? 1 : -1 }) };
      }),
    removeTask: (id: string) => set((v) => ({ ...v, tasks: v.tasks.filter((t) => t.id !== id) })),
    setNotes: (notes: string) => set((v) => ({ ...v, notes })),
  };
}
export type StudyApi = ReturnType<typeof useStudy>;

/** Moves what a visitor did before logging in into their account. */
export function adoptGuest(uid: string) {
  const g = read();
  if (g === EMPTY || (!g.saved.length && !g.solved.length && !g.cells.length)) return;
  const u = read(uid);
  const fresh = g.solved.filter((id) => !u.solved.includes(id));
  const cells = g.cells.filter((n) => !u.cells.includes(n));
  const log = { ...u.log };
  for (const [d, v] of Object.entries(g.log)) {
    const o = log[d] ?? NO_DAY;
    log[d] = { q: o.q + Math.min(v.q, fresh.length + cells.length * 4), focus: o.focus + v.focus, tasks: o.tasks + v.tasks };
  }
  write(uid, {
    ...u,
    saved: [...new Set([...u.saved, ...g.saved])],
    solved: [...u.solved, ...fresh],
    cells: [...u.cells, ...cells],
    xp: u.xp + fresh.length * XP.question + cells.length * XP.cell,
    log,
  });
  write(undefined, EMPTY);
}

const isActive = (d?: Day) => !!d && d.q + d.focus + d.tasks > 0;

/** Days in a row with some study. Today only breaks the streak once it is over. */
export function streakOf(log: Study["log"]) {
  let d = new Date();
  if (!isActive(log[dayKey(d)])) d = addDays(d, -1);
  let n = 0;
  while (isActive(log[dayKey(d)])) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

/** Monday to Sunday of this week. */
export function weekOf(log: Study["log"]) {
  const now = new Date();
  const monday = addDays(now, -((now.getDay() + 6) % 7));
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, i) => {
    const k = dayKey(addDays(monday, i));
    return { label, done: isActive(log[k]), today: k === dayKey(now) };
  });
}

export const todayOf = (log: Study["log"]) => log[dayKey()] ?? NO_DAY;
export const focusTotal = (log: Study["log"]) => Object.values(log).reduce((n, d) => n + d.focus, 0);
export const levelOf = (xp: number) => ({ level: Math.floor(xp / XP.perLevel) + 1, into: xp % XP.perLevel });
