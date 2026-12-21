"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import SniperGame from "@/components/sniper/SniperGame";

export default function SniperPage() {
  const router = useRouter();
  const { user, loading } = useAuth();

  // The arcade is for signed-in users only.
  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <main className="flex min-h-dvh flex-1 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-violet-400" />
      </main>
    );
  }

  return <SniperGame />;
}
