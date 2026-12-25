import type { Metadata, Viewport } from "next";
import { SiteData } from "@/components/site/SiteData";
import { getContent } from "@/lib/content";
import DashboardGate from "@/components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "Dashboard | Lernvo AI" };

export const viewport: Viewport = { themeColor: "#f8faff" };

export default async function DashboardPage() {
  return (
    <SiteData {...(await getContent()).forBrowser}>
      <DashboardGate />
    </SiteData>
  );
}
