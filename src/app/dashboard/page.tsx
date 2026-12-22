import type { Metadata, Viewport } from "next";
import DashboardGate from "@/components/dashboard/DashboardGate";

export const metadata: Metadata = { title: "Dashboard | Lernvo AI" };

export const viewport: Viewport = { themeColor: "#f9faff" };

export default function DashboardPage() {
  return <DashboardGate />;
}
