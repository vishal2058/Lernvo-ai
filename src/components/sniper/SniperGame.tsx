"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Aim, requestMotionPermission } from "./aim";
import { Sfx } from "./audio";
import { FaceTracker } from "./faces";
import { MODES, SniperEngine, type Hud, type Mode, type Popup, type PopupTone, type Stats } from "./engine";

type Screen = "menu" | "loading" | "playing" | "paused" | "over";
type Feed = { id: number; text: string; tone: PopupTone };
type Dmg = { id: number; angle: number };
type Banner = { id: number; title: string; sub?: string };

const BEST_KEY = (m: Mode) => `lernvo-sniper-best-${m}`;
function readBest(m: Mode) {
  try {
    return Number(localStorage.getItem(BEST_KEY(m))) || 0;
  } catch {
    return 0;
  }
}
function saveBest(m: Mode, v: number) {
  try {
    localStorage.setItem(BEST_KEY(m), String(v));
  } catch {
    /* storage unavailable */
  }
}

const EMPTY_HUD: Hud = {
  score: 0, kills: 0, tags: 0, wave: 0, health: 100, ammo: 5, mag: 5, reloading: false, reloadProgress: 0,
  combo: 0, mult: 1, timeLeft: null, scoped: false, zoom: 5, radar: [], faces: 0, onTarget: false, gyro: false,
};

const TONE: Record<PopupTone, string> = {
  normal: "text-white",
  good: "text-cyan-300",
  crit: "text-fuchsia-300",
  gold: "text-amber-300",
  friend: "text-pink-300",
  bad: "text-rose-400",
};
const DOT: Record<string, string> = { scout: "#22d3ee", striker: "#ff3b5c", heavy: "#ff8a1f", gold: "#facc15" };

export default function SniperGame() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SniperEngine | null>(null);
  const aimRef = useRef<Aim | null>(null);
  const trackerRef = useRef<FaceTracker | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sfxRef = useRef<Sfx | null>(null);
  const idRef = useRef(1);

  const [screen, setScreen] = useState<Screen>("menu");
  const [mode, setMode] = useState<Mode>("drones");
  const [loadingText, setLoadingText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [hud, setHud] = useState<Hud>(EMPTY_HUD);
  const [popups, setPopups] = useState<Popup[]>([]);
  const [feed, setFeed] = useState<Feed[]>([]);
  const [dmg, setDmg] = useState<Dmg[]>([]);
  const [banner, setBanner] = useState<Banner | null>(null);
  const [shot, setShot] = useState<{ id: number; r: string }>({ id: 0, r: "" });
  const [stats, setStats] = useState<Stats | null>(null);
  const [best, setBest] = useState<Record<Mode, number>>(() =>
    typeof window === "undefined"
      ? { drones: 0, friends: 0, mayhem: 0 }
      : { drones: readBest("drones"), friends: readBest("friends"), mayhem: readBest("mayhem") }
  );
  const [newBest, setNewBest] = useState(false);
  const [locked, setLocked] = useState(false);
  const [view, setView] = useState<"camera" | "world">("camera");

  const sfx = () => (sfxRef.current ??= new Sfx());

  const teardown = useCallback(() => {
    engineRef.current?.dispose();
    engineRef.current = null;
    aimRef.current?.stop();
    aimRef.current = null;
    trackerRef.current?.dispose();
    trackerRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    if (document.pointerLockElement) document.exitPointerLock();
  }, []);

  useEffect(
    () => () => {
      teardown();
      sfxRef.current?.close();
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    },
    [teardown]
  );

  const start = useCallback(
    async (m: Mode, v: "camera" | "world") => {
      teardown();
      setError(null);
      setStats(null);
      setNewBest(false);
      setPopups([]);
      setFeed([]);
      setDmg([]);
      setBanner(null);
      setHud(EMPTY_HUD);
      setMode(m);
      sfx().unlock();
      // Must be requested straight from the tap on iPhone
      const motion = requestMotionPermission();
      if (window.matchMedia("(pointer: coarse)").matches && !document.fullscreenElement) {
        document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).catch(() => {});
      }
      setScreen("loading");
      const wantCamera = v === "camera" || MODES[m].faces;
      setLoadingText(wantCamera ? "Opening camera…" : "Loading the arena…");

      let stream: MediaStream | null = null;
      if (wantCamera) try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
      } catch {
        stream = null;
      }
      if (!stream && MODES[m].faces) {
        setError("Friend Tag and Mayhem need the camera. Allow camera access in your browser settings and try again.");
        setScreen("menu");
        return;
      }
      const video = videoRef.current!;
      if (stream) {
        streamRef.current = stream;
        video.srcObject = stream;
        try {
          await video.play();
        } catch {
          /* autoplay is allowed for muted inline video */
        }
      }
      await motion;

      let tracker: FaceTracker | null = null;
      if (MODES[m].faces) {
        setLoadingText("Loading face tracking…");
        tracker = new FaceTracker();
        try {
          await tracker.init();
        } catch {
          teardown();
          setError("Couldn't load face tracking. Check your internet connection and try again.");
          setScreen("menu");
          return;
        }
        trackerRef.current = tracker;
      }

      const aim = new Aim();
      aim.start();
      aimRef.current = aim;

      const engine = new SniperEngine(
        canvasRef.current!,
        overlayRef.current!,
        stream ? video : null,
        m,
        {
          hud: setHud,
          popup: (p) => {
            setPopups((list) => [...list.slice(-3), p]);
            setTimeout(() => setPopups((list) => list.filter((x) => x.id !== p.id)), 1300);
          },
          feed: (text, tone) => {
            const id = idRef.current++;
            setFeed((list) => [...list.slice(-3), { id, text, tone }]);
            setTimeout(() => setFeed((list) => list.filter((x) => x.id !== id)), 4000);
          },
          shot: (r) => setShot({ id: idRef.current++, r }),
          damage: (angle) => {
            const id = idRef.current++;
            setDmg((list) => [...list.slice(-3), { id, angle }]);
            setTimeout(() => setDmg((list) => list.filter((x) => x.id !== id)), 900);
          },
          banner: (title, sub) => {
            const id = idRef.current++;
            setBanner({ id, title, sub });
            setTimeout(() => setBanner((b) => (b?.id === id ? null : b)), 2300);
          },
          over: (s) => {
            if (document.pointerLockElement) document.exitPointerLock();
            if (s.reason === "quit") return;
            const prev = readBest(s.mode);
            if (s.score > prev) {
              saveBest(s.mode, s.score);
              setBest((b) => ({ ...b, [s.mode]: s.score }));
              setNewBest(true);
            }
            setStats(s);
            setTimeout(() => setScreen("over"), 900);
          },
        },
        tracker,
        aim,
        sfx()
      );
      engineRef.current = engine;
      engine.start();
      setScreen("playing");
    },
    [teardown]
  );

  const pause = useCallback((p: boolean) => {
    const e = engineRef.current;
    if (!e || e.phase !== "playing") return;
    e.setPaused(p);
    setScreen(p ? "paused" : "playing");
  }, []);

  const toMenu = useCallback(() => {
    engineRef.current?.quit();
    teardown();
    setScreen("menu");
  }, [teardown]);

  // Pause when the app goes to the background
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) pause(true);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [pause]);

  // Desktop: pointer lock + keyboard
  useEffect(() => {
    const onLock = () => {
      const isLocked = document.pointerLockElement === canvasRef.current;
      setLocked(isLocked);
      if (!isLocked && engineRef.current?.phase === "playing" && !engineRef.current.paused) pause(true);
    };
    const onMove = (e: MouseEvent) => {
      if (document.pointerLockElement !== canvasRef.current) return;
      const z = engineRef.current?.isScoped ? 4 : 1;
      aimRef.current?.look((e.movementX * 0.0022) / z, (e.movementY * 0.0022) / z);
    };
    const onKey = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (!eng) return;
      if (e.code === "Space") {
        e.preventDefault();
        eng.fire();
      } else if (e.code === "KeyR") eng.reload();
      else if (e.code === "KeyE" || e.code === "ShiftLeft") eng.toggleScope();
      else if (e.code === "KeyP") pause(!eng.paused);
    };
    document.addEventListener("pointerlockchange", onLock);
    document.addEventListener("mousemove", onMove);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerlockchange", onLock);
      document.removeEventListener("mousemove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [pause]);

  // Touch / mouse on the play area: drag to look, tap to fire
  const drag = useRef<{ x: number; y: number; sx: number; sy: number; t: number; moved: boolean } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (screen !== "playing") return;
    const fine = e.pointerType === "mouse";
    if (fine) {
      if (document.pointerLockElement !== canvasRef.current) {
        canvasRef.current?.requestPointerLock?.();
        return;
      }
      if (e.button === 0) engineRef.current?.fire();
      if (e.button === 2) engineRef.current?.toggleScope();
      return;
    }
    drag.current = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), moved: false };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    d.x = e.clientX;
    d.y = e.clientY;
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 10) d.moved = true;
    const z = hud.scoped ? 4 : 1;
    aimRef.current?.look((dx * 0.006) / z, (dy * 0.006) / z);
  };
  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.moved && performance.now() - d.t < 300) engineRef.current?.fire();
  };

  const playing = screen === "playing" || screen === "paused";
  const hpColor = hud.health > 60 ? "from-emerald-400 to-cyan-400" : hud.health > 30 ? "from-amber-400 to-orange-500" : "from-rose-500 to-red-600";

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-black text-white" style={{ touchAction: "none" }}>
      {/* Camera feed */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
        style={{ transformOrigin: "50% 50%" }}
      />
      {/* 3D world */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onContextMenu={(e) => e.preventDefault()}
      />
      {/* Face lock-on boxes */}
      <canvas ref={overlayRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      {playing && (
        <>
          <ScopeOverlay on={hud.scoped} zoom={hud.zoom} />
          {!hud.scoped && <Crosshair shot={shot} red={hud.onTarget} />}
          <HitMarker shot={shot} />

          {/* Damage */}
          {dmg.map((d) => (
            <div key={d.id} className="sn-dmg pointer-events-none absolute inset-0" style={{ transform: `rotate(${d.angle}deg)` }}>
              <div className="absolute left-1/2 top-[8%] h-24 w-[42vmin] -translate-x-1/2 rounded-[50%] border-t-[6px] border-rose-500 shadow-[0_-8px_24px_rgba(244,63,94,0.7)]" />
            </div>
          ))}
          {dmg.length > 0 && <div key={dmg[dmg.length - 1].id} className="sn-vignette pointer-events-none absolute inset-0" />}
          {hud.health <= 30 && <div className="sn-lowhp pointer-events-none absolute inset-0" />}

          {/* Top-left: score */}
          <div className="pointer-events-none absolute left-0 top-0 p-4" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))", paddingLeft: "max(1rem, env(safe-area-inset-left))" }}>
            <div className="font-mono text-3xl font-bold tabular-nums drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">{hud.score.toLocaleString()}</div>
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider">
              {MODES[mode].drones && <Chip>🛸 {hud.kills} kills</Chip>}
              {MODES[mode].faces && <Chip>🎯 {hud.tags} tags</Chip>}
              {MODES[mode].drones && hud.wave > 0 && <Chip>Wave {hud.wave}</Chip>}
            </div>
            <div className="mt-2 space-y-1">
              {feed.map((f) => (
                <div key={f.id} className={`sn-feed w-fit rounded-md bg-black/45 px-2 py-0.5 text-[11px] font-medium backdrop-blur ${TONE[f.tone]}`}>
                  {f.text}
                </div>
              ))}
            </div>
          </div>

          {/* Top-center: timer + combo */}
          <div className="pointer-events-none absolute left-1/2 top-0 flex -translate-x-1/2 flex-col items-center gap-1.5 p-4" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
            {hud.timeLeft !== null && (
              <div className={`rounded-full border border-white/15 bg-black/50 px-4 py-1 font-mono text-lg font-bold tabular-nums backdrop-blur ${hud.timeLeft <= 10 ? "text-rose-400" : ""}`}>
                {Math.floor(hud.timeLeft / 60)}:{String(hud.timeLeft % 60).padStart(2, "0")}
              </div>
            )}
            {hud.combo > 1 && (
              <div key={hud.combo} className="sn-pulse rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-3 py-0.5 text-xs font-bold shadow-lg shadow-fuchsia-900/50">
                🔥 {hud.combo} streak · ×{hud.mult.toFixed(2)}
              </div>
            )}
            {MODES[mode].faces && !hud.scoped && (
              <div className="rounded-full bg-black/40 px-3 py-0.5 text-[11px] text-white/80 backdrop-blur">
                {hud.faces > 0 ? `${hud.faces} friend${hud.faces > 1 ? "s" : ""} in sight` : "Point the camera at a friend"}
              </div>
            )}
          </div>

          {/* Top-right: radar + pause */}
          <div className="absolute right-0 top-0 flex flex-col items-end gap-2 p-4" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))", paddingRight: "max(1rem, env(safe-area-inset-right))" }}>
            <div className="flex gap-2">
              {hud.gyro && (
                <IconBtn label="Recenter" onClick={() => aimRef.current?.recenter()}>
                  ⌖
                </IconBtn>
              )}
              <IconBtn label="Pause" onClick={() => pause(true)}>
                ❚❚
              </IconBtn>
            </div>
            {MODES[mode].drones && <Radar dots={hud.radar} />}
          </div>

          {/* Popups */}
          <div className="pointer-events-none absolute left-1/2 top-[30%] flex -translate-x-1/2 flex-col items-center">
            {popups.map((p) => (
              <div key={p.id} className="sn-pop text-center">
                <div className={`text-2xl font-black italic tracking-wide drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] ${TONE[p.tone]}`}>{p.title}</div>
                <div className="font-mono text-lg font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">+{p.points}</div>
                {p.sub && <div className="text-[11px] font-semibold uppercase tracking-widest text-amber-200/90">{p.sub}</div>}
              </div>
            ))}
          </div>

          {/* Banner */}
          {banner && (
            <div key={banner.id} className="sn-banner pointer-events-none absolute inset-x-0 top-[18%] text-center">
              <div className="bg-gradient-to-r from-transparent via-violet-600/60 to-transparent py-3">
                <div className="text-3xl font-black italic tracking-[0.15em] drop-shadow-lg">{banner.title}</div>
                {banner.sub && <div className="mt-0.5 text-xs font-semibold uppercase tracking-[0.25em] text-cyan-200">{banner.sub}</div>}
              </div>
            </div>
          )}


          {/* Bottom-left: health + ammo */}
          <div className="pointer-events-none absolute bottom-0 left-0 p-4" style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))", paddingLeft: "max(1rem, env(safe-area-inset-left))" }}>
            {MODES[mode].drones && (
              <div className="mb-3 w-40 sm:w-52">
                <div className="mb-1 flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/70">
                  <span>Armor</span>
                  <span className="font-mono">{Math.ceil(hud.health)}</span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/10">
                  <div className={`h-full rounded-full bg-gradient-to-r ${hpColor} transition-[width] duration-300`} style={{ width: `${hud.health}%` }} />
                </div>
              </div>
            )}
            <div className="flex items-end gap-1.5">
              {Array.from({ length: hud.mag }).map((_, i) => (
                <div key={i} className={`flex flex-col items-center transition-opacity ${i < hud.ammo && !hud.reloading ? "opacity-100" : "opacity-20"}`}>
                  <div className="h-2 w-2.5 rounded-t-full bg-gradient-to-b from-amber-200 to-amber-500" />
                  <div className="h-6 w-2.5 rounded-b-sm bg-gradient-to-b from-yellow-500 to-amber-700" />
                </div>
              ))}
              <span className="ml-2 text-[11px] font-bold uppercase tracking-widest text-white/70">
                {hud.reloading ? "Reloading…" : `${hud.ammo}/${hud.mag}`}
              </span>
            </div>
            {hud.reloading && (
              <div className="mt-2 h-1 w-40 overflow-hidden rounded-full bg-white/15 sm:w-52">
                <div className="h-full bg-cyan-400" style={{ width: `${hud.reloadProgress * 100}%` }} />
              </div>
            )}
          </div>

          {/* Bottom-right: controls */}
          <div className="absolute bottom-0 right-0 flex items-end gap-3 p-4" style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))", paddingRight: "max(1rem, env(safe-area-inset-right))" }}>
            <div className="flex flex-col items-center gap-3">
              <RoundBtn size="sm" label="Reload" onPress={() => engineRef.current?.reload()}>
                ⟳
              </RoundBtn>
              <RoundBtn size="md" label="Scope" active={hud.scoped} onPress={() => engineRef.current?.toggleScope()}>
                <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="8" />
                  <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
                  <circle cx="12" cy="12" r="1.2" fill="currentColor" />
                </svg>
              </RoundBtn>
            </div>
            <RoundBtn size="lg" label="Fire" fire onPress={() => engineRef.current?.fire()}>
              <svg viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="6.5" />
                <path d="M12 1.5v6M12 16.5v6M1.5 12h6M16.5 12h6" />
              </svg>
            </RoundBtn>
          </div>

          {!hud.gyro && !locked && screen === "playing" && (
            <div className="pointer-events-none absolute inset-x-0 top-[24%] px-6 text-center text-xs text-white/60">
              Drag to look around · tap to shoot{typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches ? " · click to lock the mouse" : ""}
            </div>
          )}
        </>
      )}

      {screen === "menu" && <Menu mode={mode} setMode={setMode} view={view} setView={setView} best={best} error={error} onStart={() => start(mode, view)} />}

      {screen === "loading" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-[#07060f]/90 backdrop-blur">
          <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/15 border-t-violet-400" />
          <p className="text-sm text-white/70">{loadingText}</p>
        </div>
      )}

      {screen === "paused" && (
        <Modal>
          <h2 className="text-3xl font-black italic tracking-wider">PAUSED</h2>
          <p className="mt-1 text-sm text-white/60">{MODES[mode].title}</p>
          <div className="mt-6 flex w-full flex-col gap-2.5">
            <PrimaryBtn onClick={() => pause(false)}>Resume</PrimaryBtn>
            {hud.gyro && (
              <GhostBtn
                onClick={() => {
                  aimRef.current?.recenter();
                  pause(false);
                }}
              >
                Recenter view
              </GhostBtn>
            )}
            <GhostBtn onClick={toMenu}>Quit to modes</GhostBtn>
          </div>
        </Modal>
      )}

      {screen === "over" && stats && (
        <GameOver stats={stats} best={best[stats.mode]} newBest={newBest} onAgain={() => start(stats.mode, view)} onMenu={toMenu} />
      )}
    </div>
  );
}

// ---------- pieces ----------

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-black/45 px-2 py-0.5 backdrop-blur">{children}</span>;
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-black/45 text-sm font-bold backdrop-blur transition active:scale-95"
    >
      {children}
    </button>
  );
}

function RoundBtn({
  children, label, onPress, size, fire, active,
}: { children: React.ReactNode; label: string; onPress: () => void; size: "sm" | "md" | "lg"; fire?: boolean; active?: boolean }) {
  const dim = size === "lg" ? "h-24 w-24" : size === "md" ? "h-16 w-16" : "h-12 w-12 text-xl";
  const look = fire
    ? "bg-gradient-to-br from-violet-500 via-violet-600 to-fuchsia-600 shadow-[0_0_30px_rgba(139,92,246,0.6)] ring-2 ring-white/30"
    : active
      ? "bg-cyan-500/80 ring-2 ring-cyan-200/70"
      : "bg-black/45 ring-1 ring-white/20 backdrop-blur";
  return (
    <button
      aria-label={label}
      onPointerDown={(e) => {
        e.stopPropagation();
        onPress();
      }}
      className={`flex items-center justify-center rounded-full text-white transition active:scale-90 ${dim} ${look}`}
    >
      {children}
    </button>
  );
}

function Crosshair({ shot, red }: { shot: { id: number }; red: boolean }) {
  const c = red ? "bg-rose-500" : "bg-white";
  return (
    <div key={shot.id} className="sn-cross pointer-events-none absolute left-1/2 top-1/2 h-0 w-0">
      {[0, 90, 180, 270].map((r) => (
        <div key={r} className="absolute left-0 top-0" style={{ transform: `rotate(${r}deg)` }}>
          <div className={`sn-arm absolute -left-[1px] h-3.5 w-[2px] rounded-full shadow-[0_0_4px_rgba(0,0,0,0.9)] ${c}`} />
        </div>
      ))}
      <div className={`absolute -left-[2px] -top-[2px] h-1 w-1 rounded-full ${c}`} />
      <div className="absolute -left-6 -top-6 h-12 w-12 rounded-full border border-white/25" />
    </div>
  );
}

function HitMarker({ shot }: { shot: { id: number; r: string } }) {
  if (!shot.id || shot.r === "miss") return null;
  const kill = shot.r === "kill" || shot.r === "crit";
  return (
    <div key={shot.id} className={`sn-hit pointer-events-none absolute left-1/2 top-1/2 h-0 w-0 ${kill ? "scale-125" : ""}`}>
      {[45, 135, 225, 315].map((r) => (
        <div key={r} className="absolute left-0 top-0" style={{ transform: `rotate(${r}deg)` }}>
          <div className={`absolute -left-[1.5px] top-2 h-3 w-[3px] rounded-full ${kill ? "bg-fuchsia-400" : "bg-white"} shadow-[0_0_6px_rgba(0,0,0,0.8)]`} />
        </div>
      ))}
    </div>
  );
}

function ScopeOverlay({ on, zoom }: { on: boolean; zoom: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 transition-opacity duration-150" style={{ opacity: on ? 1 : 0 }}>
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(circle at 50% 50%, transparent 0, transparent 40vmin, rgba(0,0,0,0.6) 41.5vmin, #000 43vmin)" }}
      />
      <svg viewBox="-100 -100 200 200" className="absolute left-1/2 top-1/2 h-[86vmin] w-[86vmin] -translate-x-1/2 -translate-y-1/2">
        <defs>
          <radialGradient id="sn-lens" cx="50%" cy="50%" r="50%">
            <stop offset="70%" stopColor="#000" stopOpacity="0" />
            <stop offset="96%" stopColor="#1e1238" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.9" />
          </radialGradient>
          <linearGradient id="sn-glare" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.14" />
            <stop offset="40%" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle r="99" fill="url(#sn-lens)" />
        <circle r="99" fill="url(#sn-glare)" />
        <circle r="98.5" fill="none" stroke="#2a1f45" strokeWidth="2.5" />
        <g stroke="#0b0b0f" strokeLinecap="round">
          <path d="M-98 0H-48M48 0H98M0 -98V-48M0 48V98" strokeWidth="3.2" />
          <path d="M-48 0H-3M3 0H48M0 -48V-3M0 3V48" strokeWidth="0.55" />
        </g>
        <g fill="#0b0b0f">
          {[1, 2, 3, 4].map((i) => (
            <g key={i}>
              <circle cx={i * 10} cy="0" r="0.95" />
              <circle cx={-i * 10} cy="0" r="0.95" />
              <circle cx="0" cy={i * 10} r="0.95" />
              <circle cx="0" cy={-i * 10} r="0.95" />
            </g>
          ))}
        </g>
        <g stroke="#0b0b0f" strokeWidth="0.45">
          {[1, 2, 3].map((i) => (
            <path key={i} d={`M${-3 + i * 0.5} ${12 + i * 9}H${3 - i * 0.5}`} />
          ))}
        </g>
        <circle r="0.9" fill="#ff2d55" />
        <circle r="2.4" fill="none" stroke="#ff2d55" strokeWidth="0.35" opacity="0.8" />
        <text x="58" y="-4" fontSize="4.2" fill="#0b0b0f" fontFamily="monospace" fontWeight="700">
          {zoom}×
        </text>
        <text x="-80" y="-4" fontSize="3.6" fill="#0b0b0f" fontFamily="monospace">
          LERNVO·X5
        </text>
      </svg>
    </div>
  );
}

function Radar({ dots }: { dots: { x: number; y: number; k: string }[] }) {
  return (
    <div className="relative h-24 w-24 overflow-hidden rounded-full border border-violet-300/30 bg-black/50 backdrop-blur sm:h-28 sm:w-28">
      <div className="sn-sweep absolute inset-0 rounded-full" />
      <div className="absolute inset-[22%] rounded-full border border-white/10" />
      <div className="absolute left-1/2 top-0 h-full w-px bg-white/10" />
      <div className="absolute left-0 top-1/2 h-px w-full bg-white/10" />
      <div
        className="absolute inset-0 rounded-full"
        style={{ background: "conic-gradient(from -27deg at 50% 50%, rgba(103,232,249,0.28) 0deg 54deg, transparent 54deg)" }}
      />
      {dots.map((d, i) => (
        <span
          key={i}
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{ left: `${50 + d.x * 44}%`, top: `${50 - d.y * 44}%`, background: DOT[d.k], boxShadow: `0 0 6px ${DOT[d.k]}` }}
        />
      ))}
      <span className="absolute left-1/2 top-1/2 h-0 w-0 -translate-x-1/2 -translate-y-1/2 border-x-[5px] border-b-[8px] border-x-transparent border-b-white" />
    </div>
  );
}

function Modal({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 p-6 backdrop-blur-md">
      <div className="sn-in flex w-full max-w-sm flex-col items-center rounded-3xl border border-white/10 bg-[#0d0b1a]/90 p-7 text-center shadow-2xl shadow-violet-950/60">
        {children}
      </div>
    </div>
  );
}

function PrimaryBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-500 py-3.5 text-base font-bold shadow-lg shadow-violet-900/50 transition hover:brightness-110 active:scale-[0.98]"
    >
      {children}
    </button>
  );
}
function GhostBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="w-full rounded-2xl border border-white/15 py-3 text-sm font-semibold transition hover:bg-white/10 active:scale-[0.98]">
      {children}
    </button>
  );
}

const MODE_ICON: Record<Mode, string> = { drones: "🛸", friends: "🎯", mayhem: "💥" };

function Menu({
  mode, setMode, view, setView, best, error, onStart,
}: {
  mode: Mode;
  setMode: (m: Mode) => void;
  view: "camera" | "world";
  setView: (v: "camera" | "world") => void;
  best: Record<Mode, number>;
  error: string | null;
  onStart: () => void;
}) {
  const faceMode = MODES[mode].faces;
  const effView = faceMode ? "camera" : view;
  return (
    <div className="absolute inset-0 overflow-y-auto bg-[#07060f]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="sn-gridlines absolute inset-0" />
      </div>
      <div className="relative mx-auto flex min-h-full max-w-xl flex-col px-5 pb-8" style={{ paddingTop: "max(1rem, env(safe-area-inset-top))" }}>
        <div className="flex items-center justify-between py-2">
          <Link href="/dashboard" className="text-sm text-white/60 transition hover:text-white">
            ← Dashboard
          </Link>
          <Link href="/play" className="text-sm text-white/60 transition hover:text-white">
            🏎️ Racer
          </Link>
        </div>

        <div className="sn-in mt-6 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-300/30 bg-cyan-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" /> Lernvo Arcade · AR
          </span>
          <h1 className="mt-4 text-5xl font-black italic leading-none tracking-tight sm:text-6xl">
            DRONE
            <br />
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-300 bg-clip-text text-transparent">SNIPER</span>
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-white/60">
            Your camera becomes the battlefield. Turn your phone to aim, scope in and take drones down in your own room.
          </p>
        </div>

        <div className="mt-7 flex flex-col gap-3">
          {(Object.keys(MODES) as Mode[]).map((m) => {
            const info = MODES[m];
            const sel = m === mode;
            return (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`group flex items-start gap-4 rounded-2xl border p-4 text-left transition ${
                  sel
                    ? "border-violet-400/70 bg-gradient-to-br from-violet-600/30 to-fuchsia-600/10 shadow-lg shadow-violet-950/50"
                    : "border-white/10 bg-white/[0.04] hover:border-white/25"
                }`}
              >
                <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${sel ? "bg-violet-500/30" : "bg-white/5"}`}>
                  {MODE_ICON[m]}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="font-bold">{info.title}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/70">{info.tag}</span>
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-white/60">{info.desc}</span>
                  {best[m] > 0 && <span className="mt-1.5 block text-[11px] font-semibold text-amber-300">🏆 Best {best[m].toLocaleString()}</span>}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-white/50">Battlefield</div>
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5">
            {([
              ["camera", "📷", "Camera AR", "Drones in your room"],
              ["world", "🌆", "Free World", "Virtual night city"],
            ] as const).map(([v, icon, label, sub]) => {
              const sel = effView === v;
              const disabled = v === "world" && faceMode;
              return (
                <button
                  key={v}
                  disabled={disabled}
                  onClick={() => setView(v)}
                  className={`rounded-xl px-3 py-2.5 text-left transition ${
                    sel ? "bg-gradient-to-br from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-950/50" : "hover:bg-white/5"
                  } ${disabled ? "cursor-not-allowed opacity-35" : ""}`}
                >
                  <div className="text-sm font-bold">
                    {icon} {label}
                  </div>
                  <div className="text-[11px] text-white/65">{disabled ? "Needs camera for faces" : sub}</div>
                </button>
              );
            })}
          </div>
        </div>

        {error && <div className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">{error}</div>}

        <button
          onClick={onStart}
          className="mt-6 w-full rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-500 to-cyan-500 py-4 text-lg font-black italic tracking-wider shadow-xl shadow-violet-900/50 transition hover:brightness-110 active:scale-[0.98]"
        >
          START MISSION →
        </button>
        <p className="mt-2 text-center text-[11px] text-white/45">
          {effView === "camera" ? "Uses your camera and motion sensors. Nothing is recorded or uploaded." : "Uses motion sensors to aim. No camera needed."}
        </p>

        <div className="mt-7 grid grid-cols-2 gap-2.5 text-xs">
          {[
            ["📱", "Turn your phone", "The world is pinned to your room"],
            ["🔭", "Scope in", "5× zoom for long shots"],
            ["💠", "Hit the core", "Glowing eye = one-shot ×2"],
            ["🎯", "Friend Tag", "Eye 150 · Nose 100 · Head 75"],
          ].map(([i, t, d]) => (
            <div key={t} className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <div className="text-lg">{i}</div>
              <div className="mt-1 font-semibold">{t}</div>
              <div className="text-white/55">{d}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-white/40">Desktop: click to lock mouse · Space fire · E scope · R reload · P pause</p>
      </div>
    </div>
  );
}

function GameOver({ stats, best, newBest, onAgain, onMenu }: { stats: Stats; best: number; newBest: boolean; onAgain: () => void; onMenu: () => void }) {
  const title = stats.reason === "dead" ? "SHOT DOWN" : "MISSION COMPLETE";
  const items: [string, string | number][] = [];
  if (MODES[stats.mode].drones) items.push(["Drones", stats.kills], ["Wave", stats.wave], ["Core shots", stats.core], ["Longest", `${stats.longest}m`]);
  if (MODES[stats.mode].faces) items.push(["Eye shots", stats.eye], ["Nose shots", stats.nose], ["Headshots", stats.head], ["Tags", stats.tags]);
  items.push(["Accuracy", `${stats.accuracy}%`], ["Best streak", stats.bestCombo]);
  return (
    <Modal>
      <div className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">{MODES[stats.mode].title}</div>
      <h2 className={`mt-1 text-3xl font-black italic tracking-wider ${stats.reason === "dead" ? "text-rose-400" : ""}`}>{title}</h2>
      <div className="mt-4 font-mono text-5xl font-bold tabular-nums">{stats.score.toLocaleString()}</div>
      {newBest ? (
        <div className="sn-pulse mt-2 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-xs font-black text-black">🏆 NEW BEST</div>
      ) : (
        <div className="mt-2 text-xs text-white/50">Best {best.toLocaleString()}</div>
      )}
      <div className="mt-5 grid w-full grid-cols-2 gap-2">
        {items.map(([k, v]) => (
          <div key={k} className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-left">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{k}</div>
            <div className="font-mono text-lg font-bold">{v}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex w-full flex-col gap-2.5">
        <PrimaryBtn onClick={onAgain}>Play again</PrimaryBtn>
        <GhostBtn onClick={onMenu}>Change mode</GhostBtn>
        <Link href="/dashboard" className="text-sm text-white/50 transition hover:text-white">
          Exit to dashboard
        </Link>
      </div>
    </Modal>
  );
}
