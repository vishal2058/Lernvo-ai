import type { MetadataRoute } from "next";
import { COLLEGES, CONTROL, POSTS } from "@/lib/content";
import { COURSES } from "@/lib/courses";
import { chapters, type Lang } from "@/lib/python-course";
import { courseHref, FREE_CHAPTERS, posterOf, videoOf } from "@/lib/python-course/info";
import { SITE_URL } from "@/lib/site";

/** The Python course in both languages, with its open videos. */
function python(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-23");
  const languages = (slug: string) => ({ "en-IN": `${SITE_URL}${courseHref("en", slug)}`, "hi-IN": `${SITE_URL}${courseHref("hi", slug)}` });
  return (["en", "hi"] as Lang[]).flatMap((lang) => [
    { url: `${SITE_URL}${courseHref(lang)}`, lastModified, changeFrequency: "weekly" as const, priority: 0.95, alternates: { languages: languages("") } },
    ...chapters(lang).map((c) => ({
      url: `${SITE_URL}${courseHref(lang, c.slug)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.85,
      alternates: { languages: languages(c.slug) },
      ...(c.n <= FREE_CHAPTERS ? { videos: [{ title: c.title, description: c.goal, thumbnail_loc: `${SITE_URL}${posterOf(c.slug, lang)}`, content_loc: `${SITE_URL}${videoOf(c.slug, lang)}`, duration: 15 }] } : {}),
    })),
  ]);
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const all: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/workshops`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/courses`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...python(),
    ...(POSTS.length ? [{ url: `${SITE_URL}/blog`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.id}`, lastModified: new Date(p.date), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(COLLEGES.length ? [{ url: `${SITE_URL}/colleges`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 }] : []),
    ...COLLEGES.map((c) => ({ url: `${SITE_URL}/colleges/${c.id}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...COURSES.filter((c) => c.id !== "python").map((c) => ({
      url: `${SITE_URL}/courses/${c.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: c.status === "open" ? 0.9 : 0.7,
    })),
    { url: `${SITE_URL}/play`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/play/hackers`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/play/sniper`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/verify`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/login`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
  return all.filter((p) => CONTROL.pages.games || !new URL(p.url).pathname.startsWith("/play"));
}
