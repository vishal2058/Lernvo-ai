import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Log in or Sign up",
  description: "Log in to Lernvo AI to save your progress, track your learning and continue your courses with your AI tutor.",
  alternates: { canonical: "/login" },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
