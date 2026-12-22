"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { Icon } from "./Icons";
import SearchDialog from "./SearchDialog";
import Sidebar from "./Sidebar";

const NAV = [
  { href: "#courses", label: "Courses" },
  { href: "#how", label: "How it works" },
  { href: "#ai-tutor", label: "AI Tutor" },
  { href: "#projects", label: "Projects" },
  { href: "#business", label: "For colleges" },
];

export function Logo() {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Lernvo AI home">
      <Image src="/logo-mark.png" alt="" width={402} height={254} loading="eager" sizes="70px" className="h-8 w-auto lg:h-10" />
      <span className="brand-type text-[25px] font-bold leading-none tracking-[-0.02em] text-[#0b1437] lg:text-[30px]">
        Lernvo <span className="text-[#1244f0]">AI</span>
      </span>
    </Link>
  );
}

export default function SiteHeader({ home = true }: { home?: boolean }) {
  const { user, loading } = useAuth();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(home ? "" : "#courses");

  // Highlight the menu item for the section on screen
  useEffect(() => {
    if (!home) return;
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
    const top = () => window.scrollY < 300 && setActive("");
    window.addEventListener("scroll", top, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", top);
    };
  }, [home]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`site-header sticky top-0 z-40 bg-white transition-shadow duration-200 ${scrolled ? "shadow-[0_1px_0_#dbe4f7,0_10px_30px_-22px_rgba(7,21,61,0.6)]" : ""}`}>
      <div className="mx-auto flex h-[66px] max-w-[1360px] items-center justify-between gap-3 px-[clamp(16px,4.5vw,64px)] lg:h-[80px]">
        <Logo />
        <nav className="hidden items-center lg:flex xl:gap-3" aria-label="Main">
          {NAV.map((n) => (
            <Link
              key={n.label}
              href={home ? n.href : "/" + n.href}
              className={`whitespace-nowrap rounded-lg px-2.5 py-2 text-[16px] xl:px-3 font-medium underline-offset-8 transition-colors hover:text-[#1244f0] ${
                active === n.href ? "text-[#1244f0] underline decoration-[3px]" : "text-[#0b1437]"
              }`}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1.5 text-[#0b1437] sm:gap-2">
          <SearchDialog className="hidden h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[#eaf2ff] sm:flex lg:hidden xl:flex" iconClass="h-[22px] w-[22px]" />
          {loading ? (
            <span className="h-11 w-[104px] lg:w-[190px]" />
          ) : user ? (
            <Link href="/dashboard" className="site-cta">
              Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="hidden whitespace-nowrap rounded-xl px-3.5 py-2.5 text-[16px] font-semibold transition-colors hover:bg-[#eaf2ff] lg:block">
                Log in
              </Link>
              <Link href="/signup" className="site-cta">
                Start free
              </Link>
            </>
          )}
          <button onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} className="flex h-11 w-11 items-center justify-center rounded-xl transition-colors hover:bg-[#eaf2ff]">
            <Icon.menu className="h-7 w-7" />
          </button>
        </div>
      </div>
      <Sidebar open={open} onClose={() => setOpen(false)} />
    </header>
  );
}
