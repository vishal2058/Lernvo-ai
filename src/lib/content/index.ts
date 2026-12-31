// Everything the admin panel saves. It comes from Firestore (src/lib/server/content.ts) and is kept in the cache until
// the next publish. A part that was never saved uses its starting text from the files in /content.
// Use this on the server only: it holds all lessons and articles.
import { cacheLife, cacheTag } from "next/cache";
import controlJson from "../../../content/control.json";
import collegesJson from "../../../content/colleges.json";
import companiesJson from "../../../content/companies.json";
import coursesJson from "../../../content/courses.json";
import photosJson from "../../../content/photos.json";
import postsJson from "../../../content/posts.json";
import siteJson from "../../../content/site.json";
import teamJson from "../../../content/team.json";
import testimonialsJson from "../../../content/testimonials.json";
import workshopsJson from "../../../content/workshops.json";
import type { IconName } from "@/components/front/Icons";
import type { Course } from "@/lib/courses";
import { isLessonCourse } from "@/lib/lesson-courses";
import { organizationOf } from "@/lib/schema";
import { isLocked, readParts } from "@/lib/server/content";
import { courseList } from "./schema";

export type FrontIcon = IconName | "python";
export type Photo = { id: string; src: string; alt: string; college: string; where: "workshops" | "courses" | "both" };
export type College = { id: string; name: string; city: string; logo: string; topic: string; date: string; students: string; photo: string; text: string; photos: { src: string; alt: string }[] };
export type Company = { id: string; name: string; logo: string; text: string; link: string };
export type Testimonial = { id: string; quote: string; name: string; post: string; place: string; photo: string };
export type Person = { id: string; name: string; post: string; photo: string; text: string; linkedin: string };
export type Post = { id: string; title: string; show: boolean; date: string; summary: string; image: string; text: string; author: string };
export type Workshop = { id: string; name: string; icon: FrontIcon; summary: string; topics: string[]; build: string; fit: string; photo: string; pic: string; picAlt: string; date: string; venue: string };
export type Module = { title: string; video: string; image: string; text: string };
export type CourseBody = { id: string; summary: string; modules: Module[] };

type Icons<T> = { [K in keyof T]: K extends "icon" ? FrontIcon : T[K] extends (infer U)[] ? Icons<U>[] : T[K] extends object ? Icons<T[K]> : T[K] };

export type Site = Icons<typeof siteJson>;
export type Control = typeof controlJson;

const START: Record<string, unknown> = { control: controlJson, site: siteJson, workshops: workshopsJson, colleges: collegesJson, companies: companiesJson, testimonials: testimonialsJson, photos: photosJson, courses: coursesJson, posts: postsJson, team: teamJson };
export const TAG = "website";

let lastGood: Record<string, string> | undefined;
async function saved(): Promise<Record<string, string>> {
  "use cache";
  cacheTag(TAG);
  // A publish clears this at once. The five minutes are only a safety net.
  cacheLife({ stale: 60, revalidate: 300, expire: 31536000 });
  try {
    lastGood = (await isLocked()) ? Object.fromEntries(Object.entries(await readParts()).map(([id, p]) => [id, p.json])) : {};
    return lastGood;
  } catch (e) {
    if (lastGood) return lastGood;
    // Without an answer a new build starts with the files. A running website fails here, so its last good page stays.
    if (process.env.NEXT_PHASE === "phase-production-build") return {};
    throw e;
  }
}

/** The website's content with the starting text filled in. `parts` maps the name of a part to its JSON. */
export function fillIn(parts: Record<string, string>): Record<string, unknown> {
  const all = Object.fromEntries(Object.entries(START).map(([id, start]) => [id, parts[id] ? JSON.parse(parts[id]) : start]));
  // Contact details saved before a new box was added use its starting text. A box that was emptied stays empty.
  const site = all.site as Site;
  return { ...all, site: { ...site, contact: { ...siteJson.contact, ...site.contact } } };
}

export async function getContent() {
  const all = fillIn(await saved());
  const SITE = all.site as Site;
  const CONTROL = all.control as Control;
  const { pages } = CONTROL;
  const bodies = all.courses as CourseBody[];
  // A course whose lessons are part of this website is open, whatever the saved list says.
  const COURSES = (courseList(all.courses) as unknown as Course[]).map((c): Course => (isLessonCourse(c.id) ? { ...c, status: "open" } : c));
  return {
    SITE,
    CONTROL,
    WORKSHOPS: all.workshops as Workshop[],
    // A page that is switched off is empty everywhere: no links, no address, not in Google.
    COLLEGES: pages.colleges ? (all.colleges as College[]) : [],
    COMPANIES: all.companies as Company[],
    TESTIMONIALS: all.testimonials as Testimonial[],
    PHOTOS: pages.photos ? (all.photos as Photo[]) : [],
    TEAM: all.team as Person[],
    /** Only the posts that are switched on, newest first. */
    POSTS: (pages.blog ? (all.posts as Post[]) : []).filter((p) => p.show).sort((a, b) => b.date.localeCompare(a.date)),
    COURSES,
    COURSE_GROUPS: [...new Set(COURSES.map((c) => c.group))],
    courseById: (id: string) => COURSES.find((c) => c.id === id),
    courseBody: (id: string) => bodies.find((c) => c.id === id),
    organization: organizationOf(SITE.contact),
    /** What the browser parts of a page need, for <SiteData>. */
    forBrowser: { courses: COURSES, games: pages.games, faq: CONTROL.front.faq },
  };
}

export const longDate = (d: string) => (d ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`)) : "");
/** For pages made from a list that can still be empty: Next.js needs at least one address. */
export const NONE = "none-yet";
