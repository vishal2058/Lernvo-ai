import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Drone Sniper AR – Free Camera Shooting Game",
  description:
    "Play Drone Sniper AR free in your browser: your phone camera becomes the battlefield. Aim with the gyroscope, scope in and shoot drones, or play Friend Tag.",
  alternates: { canonical: "/play/sniper" },
};

export default function SniperLayout({ children }: { children: React.ReactNode }) {
  return children;
}
