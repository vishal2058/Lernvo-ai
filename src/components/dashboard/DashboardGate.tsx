"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import type { CourseId } from "@/lib/lesson-courses";
import type { ChapterInfo } from "./nextStep";
import StudentDashboard from "./StudentDashboard";

/** Shows the dashboard to signed-in students and sends everyone else to the login page. */
export default function DashboardGate({ chapters }: { chapters: Record<CourseId, ChapterInfo[]> }) {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const [admin, setAdmin] = useState(false);

  // Only decides whether the link is shown. The panel itself checks the login on the server every time.
  useEffect(() => {
    if (!user) return;
    let on = true;
    user
      .getIdToken()
      .then((t) => fetch("/api/admin/me", { headers: { Authorization: `Bearer ${t}` } }))
      .then((r) => r.json())
      .then((r) => on && setAdmin(r.admin === true), () => {});
    return () => {
      on = false;
    };
  }, [user]);

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center bg-[#0c1523] [html[data-front=day]_&]:bg-[#dfe9ff]">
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
      admin={admin}
      chapters={chapters}
      onLogout={async () => {
        await logout();
        router.replace("/");
      }}
    />
  );
}
