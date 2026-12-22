"use client";

import { useEffect, useState } from "react";
import { Icon } from "./Icons";

/** Thin reading-progress bar at the top and a back-to-top button. */
export default function ScrollFx() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? window.scrollY / max : 0);
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return (
    <>
      <div className="fixed inset-x-0 top-0 z-[55] h-[3px]">
        <div className="h-full origin-left bg-gradient-to-r from-[#1a7cf5] to-[#22c3ff]" style={{ transform: `scaleX(${p})` }} />
      </div>
      <button
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className={`fixed bottom-24 right-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#1a7cf5] text-white shadow-[0_12px_28px_-10px_rgba(22,115,255,0.9)] transition-all duration-300 hover:bg-[#0b66e0] lg:bottom-8 lg:right-8 ${
          p > 0.06 ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
        }`}
      >
        <Icon.arrow className="h-5 w-5 -rotate-90" />
      </button>
    </>
  );
}
