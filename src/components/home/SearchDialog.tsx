"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { COURSES } from "@/lib/courses";
import { Icon } from "./Icons";

const ITEMS: { t: string; k: string; href: string; group: string }[] = [
  { t: "Programming (Python, Java, C++)", k: "python java c++ javascript dsa coding", href: "#track-programming", group: "Programs" },
  { t: "Artificial Intelligence", k: "ai prompt", href: "#track-ai", group: "Programs" },
  { t: "Machine Learning", k: "ml scikit models", href: "#track-ml", group: "Programs" },
  { t: "Data Science & Analytics", k: "data pandas sql power bi excel analyst", href: "#track-data", group: "Programs" },
  { t: "Generative AI & LLMs", k: "genai llm rag agents chatgpt langchain", href: "#track-genai", group: "Programs" },
  { t: "Deep Learning", k: "pytorch tensorflow cnn nlp neural", href: "#track-dl", group: "Programs" },
  { t: "Full-Stack Development", k: "web react next node mongodb html css", href: "#track-fullstack", group: "Programs" },
  { t: "Cloud & DevOps", k: "aws docker ci cd linux git", href: "#track-cloud", group: "Programs" },
  { t: "Cybersecurity", k: "security hacking owasp network", href: "#track-cyber", group: "Programs" },
  { t: "AI Tutor", k: "doubt chat mentor help", href: "#ai-tutor", group: "Platform" },
  { t: "Real Projects", k: "portfolio project build", href: "#projects", group: "Platform" },
  { t: "Career Outcomes", k: "job role career hire placement", href: "#careers", group: "Platform" },
  { t: "Platform Features", k: "features certificate quiz", href: "#features", group: "Platform" },
  { t: "For Colleges & Companies", k: "business college partner training", href: "#business", group: "Platform" },
  { t: "FAQ", k: "questions help", href: "#faq", group: "Platform" },
  { t: "Python practice", k: "quiz question solve", href: "#practice", group: "Platform" },
  { t: "Take a break (games)", k: "game play sniper racer arcade", href: "#break", group: "Platform" },
  { t: "Log in / Sign up", k: "login signup account", href: "/login", group: "Account" },
  ...COURSES.map((c) => ({ t: c.name, k: c.group, href: "#courses", group: "Course" })),
];

export default function SearchDialog({ className, iconClass }: { className: string; iconClass: string }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 30);
  }, [open]);

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? ITEMS.filter((i) => (i.t + " " + i.k).toLowerCase().includes(s)) : ITEMS;
  }, [q]);

  const go = (href: string) => {
    setOpen(false);
    setQ("");
    if (href.startsWith("#")) {
      const el = document.querySelector(href);
      if (!el) router.push("/" + href);
      else {
        history.replaceState(null, "", href);
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else router.push(href);
  };

  return (
    <>
      <button aria-label="Search" onClick={() => setOpen(true)} className={className}>
        <Icon.search className={iconClass} />
      </button>
      {open &&
        createPortal(
        <div className="fixed inset-0 z-[60] flex items-start justify-center bg-[#0b1437]/40 p-4 pt-[12vh] backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="hp-pop w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl ring-1 ring-slate-100" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4">
              <Icon.search className="h-5 w-5 text-[#1a7cf5]" />
              <input
                ref={input}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && results[0] && go(results[0].href)}
                placeholder="Search programs, topics, features…"
                className="flex-1 bg-transparent text-[16px] text-[#0b1437] outline-none placeholder:text-slate-400"
              />
              <kbd className="hidden rounded-md border border-slate-200 px-1.5 py-0.5 text-xs text-slate-400 sm:block">Esc</kbd>
            </div>
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {results.length === 0 && <p className="px-4 py-6 text-center text-sm text-slate-500">No results for “{q}”. Try “Python” or “AI”.</p>}
              {results.map((r) => (
                <button
                  key={r.t}
                  onClick={() => go(r.href)}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left transition hover:bg-[#eef4ff]"
                >
                  <span className="text-[15px] font-medium text-[#0b1437]">{r.t}</span>
                  <span className="text-xs font-semibold text-[#1a7cf5]">{r.group}</span>
                </button>
              ))}
            </div>
          </div>
        </div>,
          document.body
        )}
    </>
  );
}
