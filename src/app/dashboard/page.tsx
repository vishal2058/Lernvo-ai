import type { Metadata, Viewport } from "next";
import { SiteData } from "@/components/site/SiteData";
import { getContent } from "@/lib/content";
import type { CourseId } from "@/lib/lesson-courses";
import { chapters } from "@/lib/python-course";
import DashboardGate from "@/components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "Dashboard | Lernvo AI" };

export const viewport: Viewport = { themeColor: "#d3e5ff" };

// Only the names go to the browser, not the whole course text.
const names = (course: CourseId) => chapters("en", course).map(({ slug, title, goal }) => ({ slug, title, goal }));
const CHAPTER_NAMES = { python: names("python"), "ai-fundamentals": names("ai-fundamentals"), "prompt-engineering": names("prompt-engineering") };

export default async function DashboardPage() {
  const { forBrowser, WORKSHOPS, SITE } = await getContent();
  const events = WORKSHOPS.map(({ id, name, summary, topics, build, fit, date, venue }) => ({ id, name, summary, topics, build, fit, date, venue }));
  return (
    <SiteData {...forBrowser}>
      <DashboardGate chapters={CHAPTER_NAMES} workshops={events} contact={SITE.contact} />
    </SiteData>
  );
}
