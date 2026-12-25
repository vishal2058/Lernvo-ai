import { LESSONS, type CourseId } from "@/lib/lesson-courses";
import type { Lang } from "./index";

// Small facts the browser needs, kept apart from the course text so pages stay light.
export const FREE_CHAPTERS = 3;
export const SECTIONS = 4;
export const SLUGS = LESSONS.python.slugs;
export const CHAPTERS = SLUGS.length;
export const courseHref = (lang: Lang, slug = "", course: CourseId = "python") => `${lang === "hi" ? "/hi" : ""}/courses/${course}${slug ? `/${slug}` : ""}`;
export const signupHref = (back: string) => `/login?mode=signup&next=${encodeURIComponent(back)}`;
export const videoOf = (slug: string, lang: Lang, course: CourseId = "python") => `/course/${course}/video/${slug}.${lang}.mp4`;
export const posterOf = (slug: string, lang: Lang, course: CourseId = "python") => `/course/${course}/video/${slug}.${lang}.jpg`;
