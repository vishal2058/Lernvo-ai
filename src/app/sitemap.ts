import type { MetadataRoute } from "next";
import { COURSES } from "@/lib/courses";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/courses`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...COURSES.map((c) => ({
      url: `${SITE_URL}/courses/${c.id}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: c.status === "first" ? 0.9 : 0.7,
    })),
    { url: `${SITE_URL}/play`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/play/hackers`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/play/sniper`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/login`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
