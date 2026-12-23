// Everything the admin panel saves, read once when the website is built.
// Use this in server components only: it holds all lessons and articles.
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

export const SITE = siteJson as unknown as Icons<typeof siteJson>;
export const WORKSHOPS = workshopsJson as unknown as Workshop[];
export const CONTROL = controlJson;
const { pages } = CONTROL;
// A page that is switched off is empty everywhere: no links, no address, not in Google.
export const COLLEGES = pages.colleges ? (collegesJson as unknown as College[]) : [];
export const COMPANIES = companiesJson as unknown as Company[];
export const TESTIMONIALS = testimonialsJson as unknown as Testimonial[];
export const PHOTOS = pages.photos ? (photosJson as unknown as Photo[]) : [];
export const TEAM = teamJson as unknown as Person[];
/** Only the posts that are switched on, newest first. */
export const POSTS = (pages.blog ? (postsJson as unknown as Post[]) : []).filter((p) => p.show).sort((a, b) => b.date.localeCompare(a.date));
export const courseBody = (id: string) => (coursesJson as unknown as CourseBody[]).find((c) => c.id === id);

export const longDate = (d: string) => (d ? new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T00:00:00Z`)) : "");
/** For pages made from a list that can still be empty: Next.js needs at least one address. */
export const NONE = "none-yet";
