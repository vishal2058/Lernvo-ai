"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { Icon } from "./Icons";
import { Heading, card } from "./Sections";

// Loaded only when someone opens the game, so the home page stays light.
const LernvoRacer = dynamic(() => import("@/components/game/LernvoRacer"), {
  ssr: false,
  loading: () => <p className="m-auto text-muted">Loading game…</p>,
});

/** Full-screen game on top of the home page. */
function RacerDialog({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Lernvo Racer"
      className="fixed inset-0 z-[90] flex flex-col bg-[#07060f] px-4 text-foreground"
      style={{ paddingTop: "max(10px, env(safe-area-inset-top))", paddingBottom: "max(14px, env(safe-area-inset-bottom))" }}
    >
      <div className="mx-auto flex w-full max-w-[1280px] shrink-0 items-center justify-between pb-3">
        <span className="flex items-center gap-2 font-semibold">
          <Icon.gamepad className="h-5 w-5 text-cyan-300" /> Break time
        </span>
        <button
          ref={closeRef}
          onClick={onClose}
          // The game listens for Enter and Space on the window; keep them for this button.
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && e.stopPropagation()}
          className="flex h-11 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-semibold transition hover:bg-white/10"
        >
          <Icon.x className="h-4 w-4" /> Back to Lernvo
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">
        <LernvoRacer />
      </div>
    </div>,
    document.body
  );
}

const playClass =
  "mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#1a7cf5] px-6 text-[16px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(22,115,255,0.9)] transition hover:bg-[#0b66e0] active:scale-95";

export default function BreakSection() {
  const [playing, setPlaying] = useState(false);
  return (
    <section id="break" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <Heading eyebrow="Take a break" title="Refresh your mind with a quick game" sub="Studied for a while? Play for two minutes, then come back fresh." />
      <div className="m-rail mt-6 grid gap-6 sm:mt-12 lg:grid-cols-2">
        <Reveal>
          <article className={`flex h-full flex-col overflow-hidden ${card} sm:flex-row`}>
            <div className="relative h-36 shrink-0 bg-[#07060f] sm:h-auto sm:w-[44%]">
              <Image src="/home/racer.webp" alt="Lernvo Racer gameplay" fill sizes="(min-width: 640px) 280px, 100vw" className="object-cover object-bottom" />
            </div>
            <div className="flex flex-1 flex-col items-start p-5 sm:p-6 sm:py-8">
              <h3 className="text-[24px] font-bold text-[#0b1437]">Lernvo Racer</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-[#4a5578]">Dodge the traffic, collect XP orbs and beat your best score.</p>
              <p className="mt-3 text-[14px] font-medium text-[#4a5578]">Plays right here. No login needed.</p>
              <button onClick={() => setPlaying(true)} className={playClass}>
                <Icon.play className="h-5 w-5" /> Play now
              </button>
            </div>
          </article>
        </Reveal>
        <Reveal delay={120}>
          <article className={`flex h-full flex-col overflow-hidden ${card} sm:flex-row`}>
            <div aria-hidden="true" className="relative flex h-36 shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br from-[#3b1580] via-[#6d28d9] to-[#be2f8f] sm:h-auto sm:w-[44%]">
              <span className="hp-float text-[54px] sm:text-[76px]">🛸</span>
              <svg viewBox="0 0 160 160" className="absolute h-32 w-32 sm:h-44 sm:w-44" fill="none" stroke="#ffffff" strokeOpacity="0.75" strokeWidth="2">
                <circle cx="80" cy="80" r="58" />
                <path d="M80 8v34M80 118v34M8 80h34M118 80h34" />
              </svg>
            </div>
            <div className="flex flex-1 flex-col items-start p-5 sm:p-6 sm:py-8">
              <h3 className="text-[24px] font-bold text-[#0b1437]">Drone Sniper AR</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-[#4a5578]">Your camera becomes the arena. Turn your phone to aim and shoot the drones.</p>
              <p className="mt-3 text-[14px] font-medium text-[#4a5578]">Uses your camera. Login needed.</p>
              <Link href="/play/sniper" className={playClass}>
                <Icon.target className="h-5 w-5" /> Play now
              </Link>
            </div>
          </article>
        </Reveal>
      </div>
      {playing && <RacerDialog onClose={() => setPlaying(false)} />}
    </section>
  );
}
