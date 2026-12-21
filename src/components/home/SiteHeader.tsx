"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Icon } from "./Icons";
import SearchDialog from "./SearchDialog";

const NAV = [
  { href: "/", label: "Home" },
  { href: "#courses", label: "Courses" },
  { href: "#projects", label: "Projects" },
  { href: "#ai-tutor", label: "AI Tutor" },
  { href: "#community", label: "Community" },
  { href: "#business", label: "For Business" },
];

export function Logo({ size = "lg" }: { size?: "lg" | "sm" }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="Lernvo AI home">
      <Image
        src="/logo-mark.png"
        alt=""
        width={84}
        height={52}
        priority
        className={size === "lg" ? "h-8 w-auto xl:h-9" : "h-7 w-auto"}
      />
      <span className={`font-bold tracking-tight text-[#0b1437] ${size === "lg" ? "text-[22px] xl:text-[26px]" : "text-[21px]"}`}>
        Lernvo AI
      </span>
    </Link>
  );
}

export default function SiteHeader() {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("/");

  // Highlight the menu item for the section on screen
  useEffect(() => {
    const ids = NAV.map((n) => n.href).filter((h) => h.startsWith("#")).map((h) => h.slice(1));
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive("#" + e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    els.forEach((el) => io.observe(el));
    const top = () => window.scrollY < 300 && setActive("/");
    window.addEventListener("scroll", top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", top);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background,box-shadow] duration-300 ${
        scrolled ? "bg-white/85 shadow-[0_8px_30px_-18px_rgba(11,20,55,0.35)] backdrop-blur-xl" : "bg-transparent"
      }`}
    >
      {/* Desktop */}
      <div className="mx-auto hidden h-[76px] max-w-[1280px] items-center justify-between gap-4 px-6 lg:flex xl:px-10">
        <Logo />
        <nav className="flex items-center gap-0.5 xl:gap-1.5" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              className={`whitespace-nowrap rounded-xl px-3 py-2 text-[15px] font-medium transition xl:px-4 xl:text-[16px] ${
                active === n.href ? "bg-[#3a8cf6] text-white shadow-[0_6px_14px_-6px_rgba(22,115,255,0.7)]" : "text-[#0b1437] hover:bg-[#eaf2ff] hover:text-[#1673ff]"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-2 xl:gap-3">
          <SearchDialog
            className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0b1437] transition hover:scale-105 hover:text-[#1673ff]"
            iconClass="h-5 w-5"
          />
          {loading ? (
            <span className="h-11 w-[210px]" />
          ) : user ? (
            <Link href="/dashboard" className="rounded-xl bg-[#1a7cf5] px-5 py-2.5 text-[16px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(22,115,255,0.8)] transition hover:bg-[#0b66e0]">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="whitespace-nowrap rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-[15px] font-medium xl:px-5 xl:text-[16px] text-[#0b1437] transition hover:border-[#1673ff]">
                Log in
              </Link>
              <Link href="/login" className="hp-shine whitespace-nowrap rounded-xl bg-[#1a7cf5] px-4 py-2.5 text-[15px] font-semibold text-white shadow-[0_8px_20px_-8px_rgba(22,115,255,0.8)] transition hover:bg-[#0b66e0] xl:px-5 xl:text-[16px]">
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile */}
      <div className="flex h-16 items-center justify-between px-5 lg:hidden">
        <Logo size="sm" />
        <div className="flex items-center gap-2.5 text-[#0b1437]">
          <SearchDialog
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(22,90,200,0.4)] ring-1 ring-slate-100"
            iconClass="h-5 w-5"
          />
          <Link href={user ? "/dashboard" : "/login"} aria-label="Notifications" className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(22,90,200,0.4)] ring-1 ring-slate-100">
            <Icon.bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#1a7cf5] ring-2 ring-white" />
          </Link>
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} className="ml-1">
            <Icon.menu className="h-7 w-7" />
          </button>
        </div>
      </div>
      {open && (
        <div className="absolute inset-x-0 top-16 border-t border-slate-200 bg-white px-5 pb-5 pt-2 shadow-xl lg:hidden">
          {NAV.map((n) => (
            <Link key={n.label} href={n.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-base font-medium text-[#0b1437] hover:bg-blue-50">
              {n.label}
            </Link>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href={user ? "/dashboard" : "/login"} className="rounded-xl border border-slate-300 py-3 text-center text-sm font-semibold text-[#0b1437]">
              {user ? "Dashboard" : "Log in"}
            </Link>
            <Link href="/login" className="rounded-xl bg-[#1a7cf5] py-3 text-center text-sm font-semibold text-white">
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
