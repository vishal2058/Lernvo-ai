import type { Metadata, Viewport } from "next";
import Admin from "@/components/admin/Admin";

export const metadata: Metadata = { title: "Admin | Lernvo AI", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#ffffff" };

// The page itself holds nothing private. All content comes from /api/admin, which checks the login on the server.
export default function AdminPage() {
  return <Admin />;
}
