"use client";

import { useRef } from "react";
import Link from "next/link";
import { Icon } from "./Icons";

const CATS = [
  { title: "AI & Machine", sub: "Learning", icon: Icon.brain, color: "text-[#1673ff]", bg: "bg-blue-50" },
  { title: "Programming", sub: "(Python, Web, App)", icon: Icon.code, color: "text-violet-600", bg: "bg-violet-50" },
  { title: "Full-Stack", sub: "Development", icon: Icon.layers, color: "text-emerald-600", bg: "bg-emerald-50" },
  { title: "Cloud & DevOps", sub: "", icon: Icon.cloud, color: "text-sky-600", bg: "bg-sky-50" },
  { title: "Cybersecurity", sub: "", icon: Icon.shield, color: "text-rose-600", bg: "bg-rose-50" },
  { title: "Product Building", sub: "& Startups", icon: Icon.rocket, color: "text-orange-500", bg: "bg-orange-50" },
  { title: "Data Science", sub: "& Analytics", icon: Icon.chart, color: "text-indigo-600", bg: "bg-indigo-50" },
  { title: "Mobile Apps", sub: "Android & iOS", icon: Icon.phone, color: "text-teal-600", bg: "bg-teal-50" },
];

export default function CategoryRail() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 320, behavior: "smooth" });

  return (
    <div className="relative rounded-3xl border border-slate-200/70 bg-white/80 p-3 shadow-[0_20px_50px_-30px_rgba(22,115,255,0.45)] backdrop-blur sm:p-4">
      <button
        aria-label="Previous categories"
        onClick={() => scroll(-1)}
        className="absolute left-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-600 shadow-md transition hover:text-[#1673ff] md:flex"
      >
        <Icon.arrow className="h-5 w-5 rotate-180" />
      </button>
      <div ref={ref} className="no-scrollbar flex snap-x gap-3 overflow-x-auto scroll-smooth md:px-12">
        {CATS.map((c) => (
          <Link
            key={c.title}
            href="#courses"
            className={`group flex min-w-[140px] flex-1 snap-start flex-col items-center justify-center gap-2 rounded-2xl ${c.bg} px-4 py-4 text-center transition hover:-translate-y-0.5 hover:shadow-md sm:min-w-[150px]`}
          >
            <c.icon className={`h-8 w-8 ${c.color} transition group-hover:scale-110`} />
            <span className="text-sm font-semibold leading-tight text-[#0b1b3f]">
              {c.title}
              {c.sub && <span className={`block ${c.sub.startsWith("(") ? "text-[11px] font-medium text-slate-500" : ""}`}>{c.sub}</span>}
            </span>
          </Link>
        ))}
      </div>
      <button
        aria-label="Next categories"
        onClick={() => scroll(1)}
        className="absolute right-2 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-slate-600 shadow-md transition hover:text-[#1673ff] md:flex"
      >
        <Icon.arrow className="h-5 w-5" />
      </button>
    </div>
  );
}
