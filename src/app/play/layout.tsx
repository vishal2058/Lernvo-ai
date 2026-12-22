import type { Viewport } from "next";

// The games keep their dark look, whatever the site theme is.
export const viewport: Viewport = { themeColor: "#07060f" };

export default function PlayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
