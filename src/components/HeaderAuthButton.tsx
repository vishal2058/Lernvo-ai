"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

// "Log in" for visitors, "Dashboard" for signed-in users.
export default function HeaderAuthButton() {
  const { user, loading } = useAuth();
  if (loading) return <span className="h-10 w-24" />;

  return (
    <Link
      href={user ? "/dashboard" : "/login"}
      className="fade-up rounded-full border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:border-violet-400/50 hover:bg-white/10"
    >
      {user ? "Dashboard" : "Log in"}
    </Link>
  );
}
