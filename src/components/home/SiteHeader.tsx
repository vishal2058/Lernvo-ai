"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";

const NAV = [
  { href: "/", label: "Home" },
  { href: "#courses", label: "Courses" },
  { href: "#projects", label: "Projects" },
  { href: "#ai-tutor", label: "AI Tutor" },
  { href: "#community", label: "Community" },
  { href: "#business", label: "For Business" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Lernvo AI home">
      <Image src="/logo-mark.png" alt="" width={84} height={52} priority className="h-8 w-auto sm:h-9" />
      <span className={`font-extrabold tracking-tight text-[#0b1b3f] ${compact ? "text-lg" : "text-xl sm:text-[22px]"}`}>
        Lernvo <span className="text-[#1673ff]">AI</span>
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all ${
        scrolled ? "border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {NAV.map((n, i) => (
            <Link
              key={n.label}
              href={n.href}
              className={`rounded-full px-4 py-2 text-[15px] font-medium transition ${
                i === 0 ? "bg-[#1673ff] text-white shadow-md shadow-blue-500/25" : "text-slate-700 hover:bg-blue-50 hover:text-[#1673ff]"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="#courses"
            aria-label="Search courses"
            className="hidden h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-600 transition hover:border-blue-300 hover:text-[#1673ff] md:flex"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" />
            </svg>
          </Link>
          {loading ? (
            <span className="h-10 w-40" />
          ) : user ? (
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#1673ff] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-[#0b5bd3]"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-[#1673ff] hover:text-[#1673ff] sm:block"
              >
                Log in
              </Link>
              <Link
                href="/login"
                className="hidden rounded-xl bg-[#1673ff] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-[#0b5bd3] sm:block"
              >
                Get Started
              </Link>
            </>
          )}
          <button
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-800 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-2 shadow-xl lg:hidden">
          <nav className="flex flex-col" aria-label="Mobile">
            {NAV.map((n) => (
              <Link
                key={n.label}
                href={n.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-3 text-base font-medium text-slate-800 hover:bg-blue-50"
              >
                {n.label}
              </Link>
            ))}
            <Link href="/play" onClick={() => setOpen(false)} className="rounded-xl px-3 py-3 text-base font-medium text-slate-800 hover:bg-blue-50">
              🎮 Arcade
            </Link>
          </nav>
          {!user && (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link href="/login" className="rounded-xl border border-slate-300 py-3 text-center text-sm font-semibold text-slate-800">
                Log in
              </Link>
              <Link href="/login" className="rounded-xl bg-[#1673ff] py-3 text-center text-sm font-semibold text-white">
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
