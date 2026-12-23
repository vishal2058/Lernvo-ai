"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { setPref } from "@/components/home/prefs";
import { Ico } from "./Icons";

const NAV = [
  ["Home", "/"],
  ["Workshops", "/workshops"],
  ["AI Skills", "/#skills"],
  ["For Colleges", "#colleges"],
  ["For Companies", "#companies"],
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
function ThemeButton() {
  const flip = () => {
    const root = document.documentElement;
    const day = root.dataset.front !== "day";
    if (day) root.dataset.front = "day";
    else delete root.dataset.front;
    setPref("dark", !day);
  };
  return (
    <button type="button" onClick={flip} className="wk-round" data-wk="theme" aria-label="Switch between light and dark">
      <Ico name="sun" className="wk-night" />
      <Ico name="moon" className="wk-day" />
    </button>
  );
}

/** `at` is the page the header sits on. */
export default function FrontHeader({ at }: { at: "/" | "/workshops" }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const account = user ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Login" };

  return (
    <header className="wk-head">
      <div className="wk-wrap wk-bar">
        <Brand />
        <nav className="wk-nav" aria-label="Main">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className={href === at ? "on" : ""} aria-current={href === at ? "page" : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="wk-acts">
          <ThemeButton />
          <Link href={account.href} className="wk-btn line sm wk-wide">
            {account.label}
          </Link>
          <a href="#colleges" className="wk-btn full sm wk-wide">
            Connect With Us <Ico name="arrow" />
          </a>
          <button type="button" className="wk-round bare wk-menu-btn" data-wk="menu" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="wk-menu" onClick={() => setOpen(!open)}>
            <Ico name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      <nav id="wk-menu" className="wk-drop" aria-label="Menu" hidden={!open} onClick={() => setOpen(false)}>
        {NAV.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
        <div>
          <Link href={account.href} className="wk-btn line">
            {account.label}
          </Link>
          <a href="#colleges" className="wk-btn full">
            Connect With Us <Ico name="arrow" />
          </a>
        </div>
      </nav>
    </header>
  );
}
