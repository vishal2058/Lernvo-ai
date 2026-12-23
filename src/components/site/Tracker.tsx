"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";
import { useStudy } from "@/lib/study";
import "./site.css";

type Choice = { off?: boolean; asked?: boolean; agreed?: boolean };
const EVENT = "lernvo-choice";
export const tellChoice = (c: Choice) => window.dispatchEvent(new CustomEvent(EVENT, { detail: c }));

/**
 * Counts pages and active time. A student's name is linked only after they said yes on the card below;
 * everyone else is one visit without a name, with an id that is forgotten when the tab closes.
 */
export default function Tracker() {
  const path = usePathname();
  const { user, loading } = useAuth();
  const [choice, setChoice] = useState<Choice | null>(null);
  const study = useStudy(user?.uid);
  const own = path.startsWith("/admin");

  useEffect(() => {
    const on = (e: Event) => setChoice((e as CustomEvent<Choice>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  useEffect(() => {
    if (!user || own) return;
    let on = true;
    user
      .getIdToken()
      .then((t) => fetch("/api/choice", { headers: { Authorization: `Bearer ${t}` } }))
      .then((r) => r.json())
      .then((c) => on && setChoice(c), () => {});
    return () => {
      on = false;
    };
  }, [user, own]);

  const progress = {
    chapters: Object.values(study.lessons).filter((l) => l.done).length,
    exam: study.exam,
    xp: study.xp,
    games: study.cells.length,
  };
  const latest = useRef({ progress, user, agreed: false });
  useEffect(() => {
    latest.current = { progress, user, agreed: choice?.agreed === true };
  });

  const waiting = loading || (Boolean(user) && !choice);
  useEffect(() => {
    if (own || waiting) return;
    let seconds = 0;
    let opened = true;
    let token = "";
    let touched = Date.now();
    let off = false;
    const refresh = async () => {
      const { user: u, agreed } = latest.current;
      token = u && agreed ? await u.getIdToken().catch(() => "") : "";
    };
    const send = () => {
      if (off || (!opened && seconds < 2)) return;
      let visit = "";
      let begin = false;
      let first = false;
      let named = false;
      try {
        visit = sessionStorage.getItem("lernvo-visit") ?? "";
        if (!visit) {
          visit = Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => (n % 36).toString(36)).join("");
          sessionStorage.setItem("lernvo-visit", visit);
          begin = true;
          first = !localStorage.getItem("lernvo-seen");
          localStorage.setItem("lernvo-seen", "1");
        }
        // The first time in this visit that the student is known.
        if (token && sessionStorage.getItem("lernvo-named") !== visit) {
          sessionStorage.setItem("lernvo-named", visit);
          named = true;
        }
      } catch {
        return; // storage is blocked: respect it and count nothing
      }
      let from = "";
      try {
        const host = document.referrer ? new URL(document.referrer).host : "";
        if (host !== location.host) from = host;
      } catch {}
      const body = JSON.stringify({ visit, path, seconds, opened, begin, first, named, from, phone: matchMedia("(max-width: 760px)").matches, ...(token ? { study: latest.current.progress } : {}) });
      seconds = 0;
      opened = false;
      fetch("/api/track", { method: "POST", keepalive: true, headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body })
        .then((r) => r.json())
        .then((r) => { off = r.off === true; }, () => {});
    };
    // Time counts only while the page is really in use: visible, and touched in the last three minutes.
    const touch = () => { touched = Date.now(); };
    const clock = setInterval(() => {
      if (!document.hidden && Date.now() - touched < 180000) seconds++;
      if (seconds >= 120) { send(); void refresh(); }
    }, 1000);
    const leave = () => { if (document.hidden) send(); };
    const kinds = ["pointerdown", "keydown", "scroll", "pointermove"] as const;
    kinds.forEach((k) => addEventListener(k, touch, { passive: true }));
    document.addEventListener("visibilitychange", leave);
    const start = setTimeout(() => void refresh().then(send), 1500);
    return () => {
      clearTimeout(start);
      clearInterval(clock);
      kinds.forEach((k) => removeEventListener(k, touch));
      document.removeEventListener("visibilitychange", leave);
      send();
    };
  }, [path, own, waiting, choice?.agreed]);

  if (!user || own || !choice || choice.off || choice.asked || path === "/privacy") return null;
  return <Ask onDone={setChoice} />;
}

function Ask({ onDone }: { onDone: (c: Choice) => void }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const say = async (agree: boolean) => {
    setBusy(true);
    const c = await saveChoice(user!, agree);
    onDone(c ?? { off: true });
  };
  return (
    <div className="st-ask" role="dialog" aria-labelledby="st-ask-t">
      <h2 id="st-ask-t">Can we save your learning activity?</h2>
      <p>
        If you say yes, Lernvo AI saves the pages you open, your time on the website and your course progress with your name, so we can help you learn. If you are under 18, please choose No. Everything works the same. <Link href="/privacy">Read more</Link>
      </p>
      <div>
        <button disabled={busy} onClick={() => say(true)}>I am 18 or older, yes</button>
        <button disabled={busy} onClick={() => say(false)}>No</button>
      </div>
    </div>
  );
}

export async function saveChoice(user: { getIdToken: () => Promise<string> }, agree: boolean): Promise<Choice | null> {
  try {
    const r = await fetch("/api/choice", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user.getIdToken()}` }, body: JSON.stringify({ agree }) });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}
