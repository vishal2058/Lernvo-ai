import type { Metadata, Viewport } from "next";
import FrontPage from "@/components/front/FrontPage";
import { getContent } from "@/lib/content";

export const metadata: Metadata = {
  title: "Log in or Sign up",
  description: "Log in to Lernvo AI to save your progress, track your learning and continue your courses with your AI tutor.",
  alternates: { canonical: "/login" },
};

export const viewport: Viewport = { themeColor: "#0c1523" };

export default async function LoginLayout({ children }: { children: React.ReactNode }) {
  const { organization } = await getContent();
  return (
    <FrontPage at="/login" schema={[organization]}>
      {children}
    </FrontPage>
  );
}
