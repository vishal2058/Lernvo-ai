import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { inGoogle } from "@/lib/courses";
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

// Pages without a real change date have no lastModified. Google ignores dates that say "now" every time.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { COLLEGES, CONTROL, COURSES, POSTS, WORKSHOPS } = await getContent();
  const all: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/workshops`, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/courses`, changeFrequency: "weekly", priority: 0.9 },
    ...WORKSHOPS.map((w) => ({ url: `${SITE_URL}/workshops/${w.id}`, changeFrequency: "monthly" as const, priority: 0.9 })),
    { url: `${SITE_URL}/about`, changeFrequency: "monthly", priority: 0.8 },
    ...python(),
    ...(POSTS.length ? [{ url: `${SITE_URL}/blog`, changeFrequency: "weekly" as const, priority: 0.8 }] : []),
    ...POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.id}`, lastModified: new Date(p.date), ...(p.image ? { images: [`${SITE_URL}${p.image}`] } : {}), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...(COLLEGES.length ? [{ url: `${SITE_URL}/colleges`, changeFrequency: "monthly" as const, priority: 0.7 }] : []),
    ...COLLEGES.map((c) => ({ url: `${SITE_URL}/colleges/${c.id}`, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...COURSES.filter((c) => c.id !== "python" && inGoogle(c)).map((c) => ({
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
