import type { CourseId } from "@/lib/lesson-courses";
import aiEn from "../ai-course/en.json";
import aiHi from "../ai-course/hi.json";
import aiSeconds from "../ai-course/seconds.json";
import promptEn from "../lessons/prompt-engineering/en.json";
import promptHi from "../lessons/prompt-engineering/hi.json";
import promptSeconds from "../lessons/prompt-engineering/seconds.json";
import en from "./en.json";
import hi from "./hi.json";

// The text of the courses. Python comes from scripts/course and AI Fundamentals from scripts/ai-course (run build.py there after a change).
// Newer courses come from scripts/lessons, one folder for each course.
export type Lang = "en" | "hi";
/** A part of the notes: with code and its output, or with an example in words. */
export type Section = { head: string; text: string; code?: string; out?: string; ex?: string };
export type Mcq = { q: string; code: string; options: string[]; a: number; why: string };
export type Chapter = {
  n: number;
  slug: string;
  title: string;
  goal: string;
  why: string;
  like: string;
  say: string[];
  syntax?: { line: string; parts: { t: string; d: string }[] };
  map: { t: string; items: string[] }[];
  /** the points to remember */
  keys?: string[];
  secs: Section[];
  mistakes: { bad: string; good: string; why: string }[];
  /** code to change and run, or a small thing to do */
  tryit: string;
  mcq: Mcq[];
};
/** The part of a chapter that loads after sign-up. */
export type Rest = Pick<Chapter, "secs" | "mistakes" | "tryit" | "mcq">;

const ALL: Record<CourseId, Record<Lang, Chapter[]>> = { python: { en, hi }, "ai-fundamentals": { en: aiEn, hi: aiHi }, "prompt-engineering": { en: promptEn, hi: promptHi } };
const SECONDS: Record<string, number> = { ...aiSeconds, ...promptSeconds };
export const chapters = (lang: Lang, course: CourseId = "python") => ALL[course][lang];
export const chapterBySlug = (lang: Lang, slug: string, course: CourseId = "python") => ALL[course][lang].find((c) => c.slug === slug);
/** How long the video of a chapter is. All Python videos are 15 seconds. */
export const videoSeconds = (slug: string, lang: Lang) => Math.round(SECONDS[`${slug}.${lang}`] ?? 15);
