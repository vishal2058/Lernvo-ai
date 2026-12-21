"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import LernvoRacer from "@/components/game/LernvoRacer";

export default function PlayPage() {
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

  return (
    <main className="relative flex h-dvh flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      <header className="relative z-10 flex shrink-0 items-center justify-between px-4 py-3 sm:px-8">
        <Link href="/dashboard" className="flex items-center gap-2 text-sm text-muted transition hover:text-foreground">
          ← Dashboard
        </Link>
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-cyan-500 text-sm font-bold text-white">
            L
          </span>
          <span className="font-semibold">Lernvo Arcade</span>
        </div>
        <Link href="/play/sniper" className="text-sm text-muted transition hover:text-foreground">
          🎯 Sniper →
        </Link>
      </header>

      <section className="relative z-10 flex min-h-0 flex-1 flex-col px-4 pb-4">
        <LernvoRacer />
      </section>
    </main>
  );
}
