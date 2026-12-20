"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Game, H, W, type HudState } from "./engine";

const BEST_KEY = "lernvo-racer-best";

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}
function saveBest(v: number) {
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    /* storage unavailable — keep best for this session only */
  }
}

export default function LernvoRacer() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [hud, setHud] = useState<HudState>({ score: 0, level: 1, orbs: 0, phase: "ready" });
  // Only rendered in the browser (after sign-in is checked), so reading storage here is safe.
  const [best, setBest] = useState(() => (typeof window === "undefined" ? 0 : readBest()));
  const [newBest, setNewBest] = useState(false);
  const [size, setSize] = useState({ w: W, h: H });

  // Fit the 400×700 world into the available space.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      const scale = Math.min(r.width / W, r.height / H);
      setSize({ w: Math.floor(W * scale), h: Math.floor(H * scale) });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Game loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const game = new Game();
    gameRef.current = game;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let hudTimer = 0;
    let lastPhase = game.phase;

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      game.update(dt);
      const scale = canvas.width / W; // includes device pixel ratio
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      game.draw(ctx);

      hudTimer += dt;
      if (hudTimer > 0.1 || game.phase !== lastPhase) {
        hudTimer = 0;
        if (game.phase === "over" && lastPhase !== "over") {
          const prev = readBest();
          if (game.score > prev) {
            saveBest(game.score);
            setBest(game.score);
            setNewBest(true);
          }
        }
        lastPhase = game.phase;
        setHud(game.hud());
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onVisibility = () => {
      if (document.hidden && game.phase === "playing") game.phase = "paused";
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Keep the canvas pixel size in step with its display size (sharp on retina screens).
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(size.w * dpr);
    canvas.height = Math.round(size.h * dpr);
  }, [size]);

  const start = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    setNewBest(false);
    g.start();
    setHud(g.hud());
  }, []);

  const togglePause = useCallback(() => {
    const g = gameRef.current;
    if (!g) return;
    if (g.phase === "playing") g.phase = "paused";
    else if (g.phase === "paused") g.phase = "playing";
    setHud(g.hud());
  }, []);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") { g.left = true; e.preventDefault(); }
      if (k === "arrowright" || k === "d") { g.right = true; e.preventDefault(); }
      if (k === " " || k === "enter") {
        e.preventDefault();
        if (g.phase === "ready" || g.phase === "over") start();
        else togglePause();
      }
      if (k === "p" || k === "escape") togglePause();
    };
    const up = (e: KeyboardEvent) => {
      const g = gameRef.current;
      if (!g) return;
      const k = e.key.toLowerCase();
      if (k === "arrowleft" || k === "a") g.left = false;
      if (k === "arrowright" || k === "d") g.right = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [start, togglePause]);

  // Touch / mouse drag on the track steers the car towards your finger.
  const toWorldX = (clientX: number) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return ((clientX - r.left) / r.width) * W;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    const g = gameRef.current;
    if (!g || g.phase !== "playing") return;
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    g.targetX = toWorldX(e.clientX);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const g = gameRef.current;
    if (!g || g.targetX === null) return;
    g.targetX = toWorldX(e.clientX);
  };
  const onPointerUp = () => {
    const g = gameRef.current;
    if (g) g.targetX = null;
  };

  const hold = (dir: "left" | "right", on: boolean) => {
    const g = gameRef.current;
    if (g) g[dir] = on;
  };

  const { phase } = hud;

  return (
    <div className="flex h-full w-full flex-col items-center">
      {/* Scoreboard */}
      <div className="mb-3 flex w-full max-w-[420px] items-center justify-between gap-2 text-sm" style={{ maxWidth: size.w }}>
        <Stat label="Score" value={hud.score} highlight />
        <Stat label="Level" value={hud.level} />
        <Stat label="XP orbs" value={hud.orbs} />
        <Stat label="Best" value={Math.max(best, phase === "over" ? hud.score : 0)} />
        <button
          onClick={togglePause}
          disabled={phase !== "playing" && phase !== "paused"}
          aria-label={phase === "paused" ? "Resume" : "Pause"}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg transition hover:bg-white/10 disabled:opacity-30"
        >
          {phase === "paused" ? "▶" : "❚❚"}
        </button>
      </div>

      {/* Track */}
      <div ref={wrapRef} className="relative flex w-full flex-1 items-start justify-center" style={{ minHeight: 0 }}>
        <div className="relative" style={{ width: size.w, height: size.h }}>
          <canvas
            ref={canvasRef}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            className="block touch-none select-none rounded-3xl border border-white/10 shadow-2xl shadow-violet-950/50"
            style={{ width: size.w, height: size.h }}
          />

          {phase === "ready" && (
            <Overlay>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-cyan-300">Lernvo Arcade</p>
              <h2 className="mt-2 bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-4xl font-extrabold text-transparent">
                Lernvo Racer
              </h2>
              <p className="mt-3 max-w-[260px] text-sm text-muted">
                Dodge the traffic and grab the glowing <span className="text-cyan-300">XP orbs</span>. The faster you go,
                the higher your level!
              </p>
              <PlayButton onClick={start}>Start race</PlayButton>
              <ul className="mt-5 space-y-1 text-xs text-muted">
                <li>⌨️ Arrow keys or A / D to steer</li>
                <li>👆 On phone: drag on the road or use the buttons</li>
                <li>⏸ Space or P to pause</li>
              </ul>
            </Overlay>
          )}

          {phase === "paused" && (
            <Overlay>
              <h2 className="text-3xl font-bold">Paused</h2>
              <PlayButton onClick={togglePause}>Resume</PlayButton>
            </Overlay>
          )}

          {phase === "over" && (
            <Overlay>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-pink-300">Crash!</p>
              <h2 className="mt-2 text-3xl font-extrabold">Game over</h2>
              {newBest && (
                <p className="mt-3 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-4 py-1 text-sm font-semibold">
                  🏆 New best score!
                </p>
              )}
              <div className="mt-5 grid grid-cols-3 gap-3 text-center">
                <Result label="Score" value={hud.score} />
                <Result label="Level" value={hud.level} />
                <Result label="XP orbs" value={hud.orbs} />
              </div>
              <p className="mt-4 text-sm text-muted">Best: {Math.max(best, hud.score)}</p>
              <PlayButton onClick={start}>Race again</PlayButton>
            </Overlay>
          )}
        </div>
      </div>

      {/* Phone controls */}
      <div className="mt-3 grid w-full grid-cols-2 gap-3 md:hidden" style={{ maxWidth: size.w }}>
        {(["left", "right"] as const).map((dir) => (
          <button
            key={dir}
            aria-label={`Steer ${dir}`}
            onPointerDown={(e) => { e.preventDefault(); hold(dir, true); }}
            onPointerUp={() => hold(dir, false)}
            onPointerLeave={() => hold(dir, false)}
            onPointerCancel={() => hold(dir, false)}
            onContextMenu={(e) => e.preventDefault()}
            className="h-16 touch-none select-none rounded-2xl border border-white/10 bg-white/5 text-2xl active:bg-violet-500/30"
          >
            {dir === "left" ? "◀" : "▶"}
          </button>
        ))}
      </div>
    </div>
  );
}

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1.5">
      <div className="truncate text-[10px] uppercase tracking-wider text-muted">{label}</div>
      <div className={`font-mono text-base font-semibold tabular-nums ${highlight ? "text-cyan-300" : ""}`}>{value}</div>
    </div>
  );
}

function Result({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2">
      <div className="font-mono text-xl font-bold tabular-nums">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

function Overlay({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-[#07060f]/75 p-6 text-center backdrop-blur-sm">
      {children}
    </div>
  );
}

function PlayButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className="mt-6 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 px-8 py-3 font-semibold text-white shadow-lg shadow-violet-900/40 transition hover:scale-[1.03] hover:brightness-110 active:scale-95"
    >
      {children}
    </button>
  );
}
