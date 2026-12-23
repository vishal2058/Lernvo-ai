import en from "./en.json";
import hi from "./hi.json";

// The Python course. Text comes from scripts/course (run build.py after a change there).
export type Lang = "en" | "hi";
export type Section = { head: string; text: string; code: string; out: string };
export type Mcq = { q: string; code: string; options: string[]; a: number; why: string };
export type Chapter = {
  n: number;
  slug: string;
  title: string;
  goal: string;
  why: string;
  like: string;
  code: string;
  out: string;
  say: string[];
  syntax: { line: string; parts: { t: string; d: string }[] };
  map: { t: string; items: string[] }[];
  secs: Section[];
  mistakes: { bad: string; good: string; why: string }[];
  tryit: string;
  mcq: Mcq[];
};
/** The part of a chapter that loads after sign-up. */
export type Rest = Pick<Chapter, "secs" | "mistakes" | "tryit" | "mcq">;

const ALL: Record<Lang, Chapter[]> = { en, hi };
export const chapters = (lang: Lang) => ALL[lang];
export const chapterBySlug = (lang: Lang, slug: string) => ALL[lang].find((c) => c.slug === slug);
