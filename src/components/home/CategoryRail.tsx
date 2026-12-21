"use client";

import { useRef } from "react";
import Link from "next/link";
import { Icon } from "./Icons";
import { CATS } from "./categories";


export default function CategoryRail() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => ref.current?.scrollBy({ left: dir * 300, behavior: "smooth" });

  return (
    <div className="flex items-center gap-3 rounded-[28px] bg-white/90 px-4 py-4 shadow-[0_18px_40px_-24px_rgba(22,90,200,0.45)] ring-1 ring-slate-100 backdrop-blur">
      <button aria-label="Previous" onClick={() => scroll(-1)} className="flex h-10 w-10 shrink-0 items-center justify-center text-slate-500 transition hover:text-[#1673ff]">
        <Icon.chevron className="h-7 w-7 rotate-180" />
      </button>
      <div ref={ref} className="no-scrollbar flex flex-1 gap-4 overflow-x-auto scroll-smooth">
        {CATS.map((c, i) => (
          <Link
            key={c.title}
            href={c.href}
            style={{ animationDelay: `${0.5 + i * 0.08}s` }}
            className={`hp-tile hp-rise flex h-[92px] min-w-[150px] flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl ${c.bg} px-3 text-center`}
          >
            <c.icon className={`h-8 w-8 ${c.color}`} />
            <span className="text-[15px] font-semibold leading-tight text-[#0b1437]">
              {c.title}
              {c.sub && (
                <span className={`block ${c.sub.startsWith("(") ? "text-[12px] font-medium text-slate-600" : ""}`}>{c.sub}</span>
              )}
            </span>
          </Link>
        ))}
      </div>
      <button aria-label="Next" onClick={() => scroll(1)} className="flex h-10 w-10 shrink-0 items-center justify-center text-slate-500 transition hover:text-[#1673ff]">
        <Icon.chevron className="h-7 w-7" />
      </button>
    </div>
  );
}
