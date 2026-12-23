import type { Lang } from "./index";

// Small facts the browser needs, kept apart from the course text so pages stay light.
export const CHAPTERS = 21;
export const FREE_CHAPTERS = 3;
export const SECTIONS = 4;
export const PASS = 16;
export const SLUGS = ["how-python-works", "variables", "data-types", "operators", "strings", "user-input", "if-else", "while-loop", "for-loop", "lists", "tuples-and-sets", "dictionaries", "functions", "function-arguments", "list-comprehensions", "error-handling", "files", "modules", "classes", "inheritance", "generators-and-decorators"];
export const courseHref = (lang: Lang, slug = "") => `${lang === "hi" ? "/hi" : ""}/courses/python${slug ? `/${slug}` : ""}`;
export const signupHref = (back: string) => `/login?mode=signup&next=${encodeURIComponent(back)}`;
export const videoOf = (slug: string, lang: Lang) => `/course/python/video/${slug}.${lang}.mp4`;
export const posterOf = (slug: string, lang: Lang) => `/course/python/video/${slug}.${lang}.jpg`;
