"use client";

import { useSyncExternalStore } from "react";
import { courseOfChapter, LESSONS, type CourseId } from "@/lib/lesson-courses";

// A learner's own activity: saved courses, solved questions, focus time, tasks, notes and XP.
// It is kept in this browser, separately for each account.
export type Task = { id: string; text: string; done: boolean };
type Day = { q: number; focus: number; tasks: number; /** minutes spent on course pages */ learn?: number };
/** One chapter of a course: video seen, sections understood, and the quiz. */
export type Lesson = { video?: boolean; clear?: number[]; best?: number; done?: boolean; /** the day it was finished */ at?: string };
export type Certificate = { name: string; date: string; score: number; id: string };
export type Study = {
  saved: string[];
  solved: string[];
  /** Hackers Lobby levels cleared */
  cells: number[];
  /** chapters of every course, by slug */
  lessons: Record<string, Lesson>;
  /** best result in the Python final test */
  exam: number;
  cert: Certificate | null;
  /** the same two for the other courses */
  exams: Partial<Record<CourseId, number>>;
  certs: Partial<Record<CourseId, Certificate>>;
  /** the course on the first screen of the dashboard */
  course: CourseId;
  xp: number;
  log: Record<string, Day>;
  tasks: Task[];
  /** finished assignments, coding questions and project steps, by id */
  work: string[];
  notes: string;
};

const EMPTY: Study = { saved: [], solved: [], cells: [], lessons: {}, exam: 0, cert: null, exams: {}, certs: {}, course: "python", xp: 0, log: {}, tasks: [], work: [], notes: "" };
const NO_DAY: Day = { q: 0, focus: 0, tasks: 0 };
export const GOALS = { q: 5, focus: 25, tasks: 1 };
export const XP = { question: 10, cell: 25, work: 20, chapter: 50, minute: 1, perLevel: 100 };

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
      learn: (d.learn ?? 0) + (change.learn ?? 0),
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
    /** The video was watched, or a section was marked as understood. */
    learn: (slug: string, change: { video?: true; clear?: number }) =>
      set((v) => {
        const l = v.lessons[slug] ?? {};
        const clear = l.clear ?? [];
        const next = change.clear === undefined ? clear : clear.includes(change.clear) ? clear.filter((x) => x !== change.clear) : [...clear, change.clear];
        return { ...v, course: courseOfChapter(slug), lessons: { ...v.lessons, [slug]: { ...l, video: l.video || change.video, clear: next } } };
      }),
    /** All ten questions of a chapter are right. `best` is how many were right on the first try. */
    finishChapter: (slug: string, first: number) =>
      set((v) => {
        const l = v.lessons[slug] ?? {};
        return { ...v, course: courseOfChapter(slug), lessons: { ...v.lessons, [slug]: { ...l, done: true, at: l.at ?? dayKey(), best: Math.max(l.best ?? 0, first) } }, xp: v.xp + (l.done ? 0 : XP.chapter), log: bump(v, { q: 10 }) };
      }),
    finishExam: (score: number, course: CourseId) =>
      set((v) => (course === "python" ? { ...v, exam: Math.max(v.exam, score) } : { ...v, exams: { ...v.exams, [course]: Math.max(v.exams[course] ?? 0, score) } })),
    saveCertificate: (cert: Certificate, course: CourseId) => set((v) => (course === "python" ? { ...v, cert } : { ...v, certs: { ...v.certs, [course]: cert } })),
    openCourse: (course: CourseId) => set((v) => ({ ...v, course })),
    addFocus: (minutes: number) =>
      set((v) => ({ ...v, xp: v.xp + minutes * XP.minute, log: bump(v, { focus: minutes }) })),
    /** One more minute on a course page. */
    addLearn: () => set((v) => ({ ...v, log: bump(v, { learn: 1 }) })),
    /** An assignment or coding question that passed its checks. Counts once. */
    finishWork: (id: string) => set((v) => (v.work.includes(id) ? v : { ...v, work: [...v.work, id], xp: v.xp + XP.work, log: bump(v, { q: 1 }) })),
    /** A project step: tap to tick, tap again to undo. */
    toggleWork: (id: string) => set((v) => ({ ...v, work: v.work.includes(id) ? v.work.filter((x) => x !== id) : [...v.work, id] })),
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
  if (g === EMPTY || (!g.saved.length && !g.solved.length && !g.cells.length && !Object.keys(g.lessons).length)) return;
  const u = read(uid);
  const fresh = g.solved.filter((id) => !u.solved.includes(id));
  const cells = g.cells.filter((n) => !u.cells.includes(n));
  // Chapters studied before signing up move over too.
  const lessons = { ...u.lessons };
  let chapters = 0;
  for (const [slug, l] of Object.entries(g.lessons)) {
    const o = lessons[slug] ?? {};
    if (l.done && !o.done) chapters++;
    lessons[slug] = { video: o.video || l.video, clear: [...new Set([...(o.clear ?? []), ...(l.clear ?? [])])], done: o.done || l.done, best: Math.max(o.best ?? 0, l.best ?? 0), at: o.at ?? l.at };
  }
  const log = { ...u.log };
  for (const [d, v] of Object.entries(g.log)) {
    const o = log[d] ?? NO_DAY;
    log[d] = { q: o.q + Math.min(v.q, fresh.length + cells.length * 4 + chapters * 10), focus: o.focus + v.focus, tasks: o.tasks + v.tasks, learn: (o.learn ?? 0) + (v.learn ?? 0) };
  }
  write(uid, {
    ...u,
    lessons,
    saved: [...new Set([...u.saved, ...g.saved])],
    solved: [...u.solved, ...fresh],
    cells: [...u.cells, ...cells],
    xp: u.xp + fresh.length * XP.question + cells.length * XP.cell + chapters * XP.chapter,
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
/** What was done on the days that pass the test: right answers and minutes of study. */
export function sumOf(log: Study["log"], keep: (day: string) => boolean = () => true) {
  let q = 0;
  let minutes = 0;
  for (const [day, d] of Object.entries(log)) {
    if (!keep(day)) continue;
    q += d.q;
    minutes += d.focus + (d.learn ?? 0);
  }
  return { q, minutes };
}
export const focusTotal = (log: Study["log"]) => Object.values(log).reduce((n, d) => n + d.focus, 0);
export const levelOf = (xp: number) => ({ level: Math.floor(xp / XP.perLevel) + 1, into: xp % XP.perLevel });

/** How much of one chapter is finished: video 20, four sections 10 each, questions 40. */
export const lessonPercent = (l?: Lesson) => (!l ? 0 : l.done ? 100 : (l.video ? 20 : 0) + Math.min(4, l.clear?.length ?? 0) * 10);
export const chaptersDone = (lessons: Study["lessons"], course: CourseId = "python") => LESSONS[course].slugs.filter((s) => lessons[s]?.done).length;
/** How much of a whole course is finished. */
export const coursePercent = (lessons: Study["lessons"], course: CourseId) => Math.round(LESSONS[course].slugs.reduce((n, s) => n + lessonPercent(lessons[s]), 0) / LESSONS[course].slugs.length);
export const examOf = (s: Pick<Study, "exam" | "exams">, course: CourseId) => (course === "python" ? s.exam : (s.exams[course] ?? 0));
export const certOf = (s: Pick<Study, "cert" | "certs">, course: CourseId) => (course === "python" ? s.cert : (s.certs[course] ?? null));
