import type { Metadata, Viewport } from "next";
import { SiteData } from "@/components/site/SiteData";
import { getContent } from "@/lib/content";
import { chapters } from "@/lib/python-course";
import DashboardGate from "@/components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "Dashboard | Lernvo AI" };

export const viewport: Viewport = { themeColor: "#0c1523" };

// Only the names go to the browser, not the whole course text.
const CHAPTER_NAMES = chapters("en").map(({ slug, title, goal }) => ({ slug, title, goal }));

export default async function DashboardPage() {
  return (
    <SiteData {...(await getContent()).forBrowser}>
      <DashboardGate chapters={CHAPTER_NAMES} />
    </SiteData>
  );
}
