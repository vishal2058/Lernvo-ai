import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: { default: "Lernvo Arcade – Free Games for Learners", template: "%s | Lernvo Arcade" },
  description: "Take a quick break with free browser games from Lernvo AI: Lernvo Racer and the AR Drone Sniper game that uses your phone camera.",
  alternates: { canonical: "/play" },
};

// The games keep their dark look, whatever the site theme is.
export const viewport: Viewport = { themeColor: "#07060f" };

export default async function PlayLayout({ children }: { children: React.ReactNode }) {
  // Switched on and off in the admin panel.
  if (!(await getContent()).CONTROL.pages.games) notFound();
  return children;
}
