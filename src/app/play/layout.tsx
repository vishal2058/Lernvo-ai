import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Lernvo Arcade – Free Games for Learners", template: "%s | Lernvo Arcade" },
  description: "Take a quick break with free browser games from Lernvo AI: Lernvo Racer and the AR Drone Sniper game that uses your phone camera.",
  alternates: { canonical: "/play" },
};

// The games keep their dark look, whatever the site theme is.
export const viewport: Viewport = { themeColor: "#07060f" };

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return <div className="play-dark flex min-h-dvh flex-1 flex-col bg-background text-foreground">{children}</div>;
}
