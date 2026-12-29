// The questions live in scripts/hackers/*.py. Edit them there, then run: python3 scripts/hackers/build.py
import data from "./levels.json";

export type McqTask = { k: "mcq"; q: string; code: string | null; options: string[]; a: number; why: string };
export type CodeTask = {
  k: "code";
  task: string;
  start: string;
  sol: string;
  need: string[];
  tests?: [expr: string, want: string][];
  out?: string;
  stdin?: string[];
};
export type Task = McqTask | CodeTask;
export type Level = { title: string; lesson: string; tasks: Task[] };

export const LEVELS = data as unknown as Level[];
export const BLOCKS = [
  "First commands",
  "Decisions and loops",
  "Text and collections",
  "Functions",
  "Errors, files and modules",
  "Classes",
  "Advanced Python",
  "Data structures",
  "Algorithms",
  "Expert",
];

/** Seconds for the given tasks. Later levels are tighter for the amount of work. */
export function timeFor(level: number, tasks: Task[], touch: boolean) {
  const t = (level - 1) / 99;
  const work = tasks.reduce(
    (s, x) => s + (x.k === "mcq" ? 20 + (x.code?.length ?? 0) / 14 : 24 + 36 * t + Math.max(0, x.sol.length - x.start.length) * 0.8),
    0
  );
  return Math.round(work * (0.6 - 0.05 * t) * (touch ? 1.25 : 1));
}

const parts = (n: string) => (n.length > 3 && n.includes("|") ? n.split("|") : [n]);
/** The first required piece of code that is missing, if any. */
export const missing = (task: CodeTask, code: string) => {
  const n = task.need.find((x) => !parts(x).some((p) => code.includes(p)));
  return n ? parts(n)[0] : null;
};
