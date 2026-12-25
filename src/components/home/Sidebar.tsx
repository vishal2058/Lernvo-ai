"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSite } from "@/components/site/SiteData";
import { useAuth } from "@/components/AuthProvider";
import { Icon } from "./Icons";
import { usePref } from "./prefs";

type Ico = (p: { className?: string }) => React.ReactNode;

const ALL: [string, string, Ico][] = [
  ["Home", "#top", Icon.home],
  ["AI Workshops", "/workshops", Icon.layers],
  ["Courses", "/courses", Icon.book],
  ["For Colleges", "#colleges", Icon.users],
  ["For Companies", "#companies", Icon.building],
  ["FAQ", "#questions", Icon.clipboard],
];

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-300 ${on ? "bg-white" : "bg-white/25"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full shadow-md transition-all duration-300 ${
          on ? "left-6 bg-[#1a7cf5]" : "left-1 bg-white"
        }`}
      />
    </button>
  );
}

export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const { isOpen } = useSite();
  const NAV = ALL.filter(([, href]) => isOpen(href));
  const router = useRouter();
  const [dark, setDark] = usePref("dark");
  const [calm, setCalm] = usePref("calm");
  const [install, setInstall] = useState<InstallEvent | null>(null);
  const [toast, setToast] = useState("");
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstall(e as InstallEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const flash = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 2200);
  };

  const go = (href: string) => {
    onClose();
    if (href === "#top") {
      if (location.pathname !== "/") {
        router.push("/");
        return;
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (href.startsWith("#")) {
      if (!document.querySelector(href)) {
        router.push("/" + href);
        return;
      }
      setTimeout(() => document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" }), 250);
      history.replaceState(null, "", href);
    } else router.push(href);
  };

  const share = async () => {
    const data = { title: "Lernvo AI", text: "Learn trending tech skills with AI: from college to corporate.", url: location.origin };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        flash("Link copied");
      }
    } catch {
      /* share cancelled */
    }
  };

  const doInstall = async () => {
    if (install) {
      await install.prompt();
      setInstall(null);
    } else {
      flash(/iphone|ipad/i.test(navigator.userAgent) ? "Tap Share → Add to Home Screen" : "Use your browser menu → Install app");
    }
  };

  if (!mounted) return null;

  const name = user ? (user.displayName || user.email || "Learner").split(/[\s@]/)[0] : "";

  return createPortal(
    <div className={`fixed inset-0 z-[70] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      {/* overlay */}
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-[#06102b]/45 backdrop-blur-[3px] transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      {/* panel */}
      <aside
        role="dialog"
        aria-label="Menu"
        className={`sb-glass absolute right-0 top-0 flex h-full w-[86vw] max-w-[360px] flex-col text-white transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-3 pt-5" style={{ paddingTop: "max(1.25rem, env(safe-area-inset-top))" }}>
          <span className="flex items-center gap-2">
            <Image src="/logo-mark.png" alt="" width={84} height={52} className="h-7 w-auto brightness-0 invert" />
            <span className="text-[20px] font-bold">Lernvo AI</span>
          </span>
          <button onClick={onClose} aria-label="Close menu" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/25 transition hover:rotate-90 hover:bg-white/25">
            <Icon.x className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {/* account */}
          <div className={`sb-item mt-1 rounded-2xl bg-white/12 p-4 ring-1 ring-white/20 ${open ? "on" : ""}`}>
            {user ? (
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={user.photoURL} alt="" className="h-12 w-12 rounded-full ring-2 ring-white/50" referrerPolicy="no-referrer" />
                ) : (
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-lg font-bold text-[#1a7cf5]">{name.charAt(0).toUpperCase()}</span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="truncate font-bold">Hi, {name} 👋</div>
                  <div className="truncate text-xs text-white/75">{user.email}</div>
                </div>
              </div>
            ) : (
              <div>
                <div className="font-bold">Welcome to Lernvo AI 👋</div>
                <div className="mt-0.5 text-sm text-white/80">Log in to save progress and track your learning.</div>
              </div>
            )}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <Link href="/dashboard" onClick={onClose} className="rounded-xl bg-white py-2.5 text-center text-sm font-bold text-[#0b4fc4] transition hover:bg-blue-50">
                    Dashboard
                  </Link>
                  <button
                    onClick={async () => {
                      await logout();
                      onClose();
                    }}
                    className="rounded-xl bg-white/15 py-2.5 text-sm font-semibold ring-1 ring-white/30 transition hover:bg-white/25"
                  >
                    Log out
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={onClose} className="rounded-xl bg-white/15 py-2.5 text-center text-sm font-semibold ring-1 ring-white/30 transition hover:bg-white/25">
                    Log in
                  </Link>
                  <Link href="/login" onClick={onClose} className="rounded-xl bg-white py-2.5 text-center text-sm font-bold text-[#0b4fc4] transition hover:bg-blue-50">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* navigation */}
          <p className="mb-1.5 mt-5 px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Explore</p>
          <nav className="space-y-0.5">
            {NAV.map(([label, href, I], i) => (
              <button
                key={label}
                onClick={() => go(href)}
                style={{ transitionDelay: open ? `${80 + i * 35}ms` : "0ms" }}
                className={`sb-item group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15.5px] font-medium transition hover:bg-white/15 ${open ? "on" : ""}`}
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/15 transition group-hover:scale-110 group-hover:bg-white/20">
                  <I className="h-[18px] w-[18px]" />
                </span>
                <span className="flex-1">{label}</span>
                <Icon.chevron className="h-4 w-4 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100" />
              </button>
            ))}
            <button
              onClick={() => go("/play")}
              style={{ transitionDelay: open ? `${80 + NAV.length * 35}ms` : "0ms" }}
              className={`sb-item group ${isOpen("/play") ? "flex" : "hidden"} w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[15.5px] font-medium transition hover:bg-white/15 ${open ? "on" : ""}`}
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/15 transition group-hover:scale-110">
                <Icon.gamepad className="h-[18px] w-[18px]" />
              </span>
              <span className="flex-1">Lernvo Arcade</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#0b4fc4]">GAMES</span>
            </button>
          </nav>

          {/* settings */}
          <p className="mb-1.5 mt-5 px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-white/60">Settings</p>
          <div className={`sb-item space-y-1 rounded-2xl bg-white/10 p-2 ring-1 ring-white/15 ${open ? "on" : ""}`} style={{ transitionDelay: open ? "420ms" : "0ms" }}>
            <div className="flex items-center gap-3 rounded-xl px-2 py-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/12 text-lg">{dark ? "🌙" : "☀️"}</span>
              <span className="flex-1">
                <span className="block text-[15px] font-semibold">Dark mode</span>
                <span className="block text-xs text-white/70">{dark ? "On" : "Off"}</span>
              </span>
              <Toggle on={dark} onChange={setDark} label="Dark mode" />
            </div>
            <div className="flex items-center gap-3 rounded-xl px-2 py-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/12 text-lg">🌀</span>
              <span className="flex-1">
                <span className="block text-[15px] font-semibold">Reduce animations</span>
                <span className="block text-xs text-white/70">Calmer, faster page</span>
              </span>
              <Toggle on={calm} onChange={setCalm} label="Reduce animations" />
            </div>
          </div>

          {/* actions */}
          <div className={`sb-item mt-3 grid grid-cols-3 gap-2 ${open ? "on" : ""}`} style={{ transitionDelay: open ? "480ms" : "0ms" }}>
            {[
              ["📲", "Install app", doInstall],
              ["🔗", "Share", share],
              ["✉️", "Contact", () => (location.href = "mailto:hello@lernvoai.com")],
            ].map(([e, t, fn]) => (
              <button
                key={t as string}
                onClick={fn as () => void}
                className="flex flex-col items-center gap-1 rounded-2xl bg-white/10 py-3 text-xs font-semibold ring-1 ring-white/15 transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                <span className="text-xl">{e as string}</span>
                {t as string}
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-white/15 px-5 py-4 text-center text-xs text-white/65" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}>
          Learn · Build · Launch &nbsp;·&nbsp; lernvoai.com
        </div>

        {toast && (
          <div className="hp-pop absolute inset-x-6 bottom-20 rounded-xl bg-white px-4 py-3 text-center text-sm font-semibold text-[#0b4fc4] shadow-xl">{toast}</div>
        )}
      </aside>
    </div>,
    document.body
  );
}
