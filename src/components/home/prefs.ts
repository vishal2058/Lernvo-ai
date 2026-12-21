"use client";

import { useEffect, useState } from "react";

// Display preferences saved on this device: dark mode and calm (reduced) motion.
export type Pref = "dark" | "calm";
const KEY: Record<Pref, string> = { dark: "lernvo-theme", calm: "lernvo-calm" };
const EVENT = "lernvo-prefs";

function read(p: Pref): boolean {
  try {
    const v = localStorage.getItem(KEY[p]);
    if (p === "dark") return v ? v === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    return v === "1";
  } catch {
    return false;
  }
}

export function setPref(p: Pref, on: boolean) {
  try {
    localStorage.setItem(KEY[p], p === "dark" ? (on ? "dark" : "light") : on ? "1" : "0");
  } catch {
    /* storage blocked: still apply for this visit */
  }
  document.documentElement.classList.toggle(p, on);
  if (p === "dark") {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", on ? "#070b1a" : "#f7faff");
  }
  window.dispatchEvent(new Event(EVENT));
}

export function usePref(p: Pref): [boolean, (on: boolean) => void] {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const sync = () => setOn(document.documentElement.classList.contains(p));
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, [p]);
  return [on, (v: boolean) => setPref(p, v)];
}

export function readPref(p: Pref) {
  return typeof window !== "undefined" && read(p);
}
