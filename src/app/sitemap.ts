import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { inGoogle } from "@/lib/courses";
import { COURSE_IDS, isLessonCourse, type CourseId } from "@/lib/lesson-courses";
import { chapters, videoSeconds, type Lang } from "@/lib/python-course";
import { courseHref, FREE_CHAPTERS, posterOf, videoOf } from "@/lib/python-course/info";
import { SITE_URL } from "@/lib/site";

const MADE: Record<CourseId, string> = { python: "2026-12-23", "ai-fundamentals": "2026-12-26", "prompt-engineering": "2026-12-26" };
/** A course with lessons in both languages, with its open videos. */
function lessons(course: CourseId): MetadataRoute.Sitemap {
  const lastModified = new Date(MADE[course]);
  const languages = (slug: string) => ({ "en-IN": `${SITE_URL}${courseHref("en", slug, course)}`, "hi-IN": `${SITE_URL}${courseHref("hi", slug, course)}` });
  return (["en", "hi"] as Lang[]).flatMap((lang) => [
    { url: `${SITE_URL}${courseHref(lang, "", course)}`, lastModified, changeFrequency: "weekly" as const, priority: 0.95, alternates: { languages: languages("") } },
    ...chapters(lang, course).map((c) => ({
      url: `${SITE_URL}${courseHref(lang, c.slug, course)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: languages(c.slug) },
      ...(c.n <= FREE_CHAPTERS ? { videos: [{ title: c.title, description: c.goal, thumbnail_loc: `${SITE_URL}${posterOf(c.slug, lang, course)}`, content_loc: `${SITE_URL}${videoOf(c.slug, lang, course)}`, duration: videoSeconds(c.slug, lang) }] } : {}),
    })),
  ]);
}

// Pages without a real change date have no lastModified. Google ignores dates that say "now" every time.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { COLLEGES, CONTROL, COURSES, POSTS, WORKSHOPS } = await getContent();
  const all: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/workshops`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/courses`, changeFrequency: "weekly", priority: 0.9 },
    ...WORKSHOPS.map((w) => ({ url: `${SITE_URL}/workshops/${w.id}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    ...COURSE_IDS.flatMap(lessons),
    ...(POSTS.length ? [{ url: `${SITE_URL}/blog`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.id}`, lastModified: new Date(p.date), ...(p.image ? { images: [`${SITE_URL}${p.image}`] } : {}), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(COLLEGES.length ? [{ url: `${SITE_URL}/colleges`, changeFrequency: "monthly" as const, priority: 0.7 }] : []),
    ...COLLEGES.map((c) => ({ url: `${SITE_URL}/colleges/${c.id}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...COURSES.filter((c) => !isLessonCourse(c.id) && inGoogle(c)).map((c) => ({
      url: `${SITE_URL}/courses/${c.id}`,
      changeFrequency: "monthly" as const,
      priority: 0.9,
    })),
    { url: `${SITE_URL}/play`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/play/hackers`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/play/sniper`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/verify`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  return all.filter((p) => CONTROL.pages.games || !new URL(p.url).pathname.startsWith("/play"));
}
