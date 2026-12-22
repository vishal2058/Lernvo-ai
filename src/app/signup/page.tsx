import type { Metadata } from "next";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = {
  title: "Create your account",
  description: "Create a free Lernvo AI account to save your Python practice score and be ready when the first course opens.",
  alternates: { canonical: "/signup" },
};

export default function SignupPage() {
  return <AuthForm initial="signup" />;
}
