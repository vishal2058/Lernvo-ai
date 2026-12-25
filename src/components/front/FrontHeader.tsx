"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { setPref } from "@/components/home/prefs";
import CourseLink from "./CourseLink";
import { Ico, type IconName } from "./Icons";

const NAV: [string, string, IconName][] = [
  ["Home", "/", "home"],
  ["Workshops", "/workshops", "layers"],
  ["AI Skills", "/#skills", "spark"],
  ["For Colleges", "#colleges", "cap"],
  ["For Companies", "#companies", "building"],
];

export function Brand() {
  return (
    <Link href="/" className="wk-brand" aria-label="Lernvo AI home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/front/logo-amber.webp" alt="" width={56} height={35} className="wk-night" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/front/logo-blue.webp" alt="" width={56} height={35} className="wk-day" />
      <span>Lernvo AI</span>
    </Link>
  );
}

/** Night or day. The choice is remembered and used on the other pages too. */
function ThemeButton({ inMenu = false }: { inMenu?: boolean }) {
  const flip = () => {
    const root = document.documentElement;
    const day = root.dataset.front !== "day";
    if (day) root.dataset.front = "day";
    else delete root.dataset.front;
    setPref("dark", !day);
  };
  if (inMenu)
    return (
      <button type="button" onClick={flip} className="wk-flip">
        <Ico name="sun" className="wk-night" />
        <Ico name="moon" className="wk-day" />
        <span className="wk-night">Light colours</span>
        <span className="wk-day">Dark colours</span>
      </button>
    );
  return (
    <button type="button" onClick={flip} className="wk-round wk-theme" data-wk="theme" aria-label="Switch between light and dark">
      <Ico name="sun" className="wk-night" />
      <Ico name="moon" className="wk-day" />
    </button>
  );
}

/** `at` is the page the header sits on. `form` means the enquiry form is on this page, so its links stay here. */
export default function FrontHeader({ at, form, blog }: { at: string; form: boolean; blog: boolean }) {
  const links: typeof NAV = [...NAV, ...(blog ? [["Blog", "/blog", "prompt"] as (typeof NAV)[number]] : [])].map(([label, href, icon]) => [label, href.startsWith("#") && !form ? `/${href}` : href, icon]);
  const connect = form ? "#colleges" : "/#colleges";
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const account = user ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Login" };

  // While the side menu is open: the page behind stays still, and Escape or a wider window closes it.
  useEffect(() => {
    if (!open) return;
    const button = opener.current;
    const wide = matchMedia("(min-width: 1280px)");
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.documentElement.classList.add("wk-still");
    closer.current?.focus({ preventScroll: true });
    addEventListener("keydown", onKey);
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.classList.remove("wk-still");
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", close);
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <header className="wk-head">
        <div className="wk-wrap wk-bar">
          <div className="wk-left">
            <button ref={opener} type="button" className="wk-round bare wk-menu-btn" data-wk="menu" aria-label="Open menu" aria-expanded={open} aria-controls="wk-menu" onClick={() => setOpen(true)}>
              <Ico name="menu" />
            </button>
            <Brand />
          </div>
          <nav className="wk-nav" aria-label="Main">
            {links.map(([label, href]) => (
              <a key={href} href={href} className={href === at ? "on" : ""} aria-current={href === at ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <div className="wk-acts">
            <ThemeButton />
            <Link href={account.href} className="wk-btn line sm wk-login">
              {account.label}
            </Link>
            <a href={connect} className="wk-btn full sm wk-wide">
              Connect With Us <Ico name="arrow" />
            </a>
          </div>
        </div>
      </header>

      <div id="wk-menu" className={`wk-side ${open ? "open" : ""}`} inert={!open}>
        <div className="wk-shade" onClick={() => setOpen(false)} />
        <div className="wk-glass" role="dialog" aria-modal="true" aria-label="Menu">
          <button ref={closer} type="button" className="wk-round wk-shut" aria-label="Close menu" onClick={() => setOpen(false)}>
            <Ico name="close" />
          </button>
          <nav aria-label="Menu" onClick={() => setOpen(false)}>
            {links.map(([label, href, icon]) => (
              <a key={href} href={href} className={href === at ? "on" : ""} aria-current={href === at ? "page" : undefined}>
                <Ico name={icon} /> {label}
              </a>
            ))}
            <CourseLink href="/courses">
              <Ico name="play" /> Courses
            </CourseLink>
            <Link href={account.href} className="wk-btn line sm">
              {account.label}
            </Link>
            <a href={connect} className="wk-btn full sm">
              Connect
            </a>
          </nav>
          <ThemeButton inMenu />
        </div>
      </div>
    </>
  );
}
