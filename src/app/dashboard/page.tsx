"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();

  // Not signed in → send to the login page.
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

  const firstName = (user.displayName || user.email || "there").split(/[\s@]/)[0];
  const initial = firstName.charAt(0).toUpperCase();

  async function handleLogout() {
    await logout();
    router.replace("/");
  }

  return (
    <main className="relative flex min-h-dvh flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
      </div>

      <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 font-bold text-white">
            L
          </span>
          <span className="text-lg font-semibold">Lernvo AI</span>
        </Link>
        <div className="flex items-center gap-3">
          {user.photoURL ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.photoURL} alt="" className="h-9 w-9 rounded-full" referrerPolicy="no-referrer" />
          ) : (
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-sm font-semibold">
              {initial}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="rounded-full border border-white/15 px-4 py-2 text-sm transition hover:bg-white/10"
          >
            Log out
          </button>
        </div>
      </header>

      <section className="fade-up relative z-10 mx-auto w-full max-w-3xl flex-1 px-5 py-12 sm:px-8">
        <h1 className="text-3xl font-bold sm:text-4xl">Hi {firstName} 👋</h1>
        <p className="mt-2 text-muted">You&apos;re signed in as {user.email}.</p>

        <Link
          href="/play"
          className="group mt-10 flex items-center justify-between gap-5 overflow-hidden rounded-3xl border border-violet-400/30 bg-gradient-to-br from-violet-600/25 via-indigo-600/10 to-cyan-500/20 p-7 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-cyan-300/50"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">Lernvo Arcade</span>
            <h2 className="mt-2 text-2xl font-bold">🏎️ Lernvo Racer</h2>
            <p className="mt-1.5 text-sm text-muted">
              Dodge traffic, collect XP orbs and level up while we build your learning space.
            </p>
            <span className="mt-5 inline-flex rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-900/40 transition group-hover:brightness-110">
              Play now →
            </span>
          </div>
          <span aria-hidden="true" className="hidden text-7xl transition group-hover:-rotate-6 group-hover:scale-110 sm:block">
            🏁
          </span>
        </Link>

        <Link
          href="/play/sniper"
          className="group mt-5 flex items-center justify-between gap-5 overflow-hidden rounded-3xl border border-fuchsia-400/30 bg-gradient-to-br from-fuchsia-600/25 via-violet-700/15 to-rose-500/15 p-7 backdrop-blur-xl transition hover:-translate-y-0.5 hover:border-fuchsia-300/50"
        >
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-300">Lernvo Arcade · AR · New</span>
            <h2 className="mt-2 text-2xl font-bold">🎯 Drone Sniper</h2>
            <p className="mt-1.5 text-sm text-muted">
              Your camera becomes the battlefield. Turn your phone to aim, scope in and shoot drones in your room, or tag
              your friends for headshot, eye and nose points.
            </p>
            <span className="mt-5 inline-flex rounded-full bg-gradient-to-r from-fuchsia-600 to-violet-600 px-6 py-2.5 text-sm font-semibold text-white shadow-lg shadow-fuchsia-900/40 transition group-hover:brightness-110">
              Play now →
            </span>
          </div>
          <span aria-hidden="true" className="hidden text-7xl transition group-hover:rotate-6 group-hover:scale-110 sm:block">
            🛸
          </span>
        </Link>

        <div className="mt-6 rounded-3xl border border-white/10 bg-white/[0.04] p-7 backdrop-blur-xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-cyan-400/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            Coming soon
          </span>
          <h2 className="mt-4 text-xl font-semibold">Your learning space is being built</h2>
          <p className="mt-2 text-muted">
            Thanks for joining early! The AI tutor, smart quizzes and progress tracking will appear here as
            soon as they&apos;re ready.
          </p>
        </div>
      </section>
    </main>
  );
}
