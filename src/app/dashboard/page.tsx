import type { Metadata, Viewport } from "next";
import { SiteData } from "@/components/site/SiteData";
import { getContent } from "@/lib/content";
import type { CourseId } from "@/lib/lesson-courses";
import { chapters } from "@/lib/python-course";
import DashboardGate from "@/components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "Dashboard | Lernvo AI" };

export const viewport: Viewport = { themeColor: "#0c1523" };

// Only the names go to the browser, not the whole course text.
const names = (course: CourseId) => chapters("en", course).map(({ slug, title, goal }) => ({ slug, title, goal }));
const CHAPTER_NAMES = { python: names("python"), "ai-fundamentals": names("ai-fundamentals") };

export default async function DashboardPage() {
  return (
    <SiteData {...(await getContent()).forBrowser}>
      <DashboardGate chapters={CHAPTER_NAMES} />
    </SiteData>
  );
}
