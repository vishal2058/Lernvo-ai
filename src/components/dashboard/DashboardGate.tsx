"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import StudentDashboard from "./StudentDashboard";

/** Shows the dashboard to signed-in students and sends everyone else to the login page. */
export default function DashboardGate() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center bg-[#f7faff]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-200 border-t-[#1264f0]" />
      </main>
    );
  }

  const first = (user.displayName || user.email || "there").split(/[\s@]/)[0];

  return (
    <StudentDashboard
      uid={user.uid}
      name={first.charAt(0).toUpperCase() + first.slice(1)}
      email={user.email ?? undefined}
      photo={user.photoURL}
      onLogout={async () => {
        await logout();
        router.replace("/");
      }}
    />
  );
}
