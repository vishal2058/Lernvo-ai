"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import CodeEditor, { Highlight } from "./CodeEditor";
import { GUEST_LEVELS, HackersGame, type State } from "./game";
import { BLOCKS, LEVELS } from "./levels";
import { JailScene, type Region } from "./scene";
import "./hackers.css";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const Stars = ({ n }: { n: number }) => (
  <span className="hk-stars" role="img" aria-label={`${n} of 3 stars`}>
    {[1, 2, 3].map((i) => (
      <svg key={i} viewBox="0 0 24 24" className={i <= n ? "on" : ""}><path d="m12 2 3 6.6 7.2.8-5.4 4.8 1.5 7.1L12 17.7l-6.3 3.6 1.5-7.1L1.8 9.4l7.2-.8z" /></svg>
    ))}
  </span>
);

export default function HackersLobby({ uid, onCleared }: { uid?: string; onCleared: (level: number) => void }) {
  const [game] = useState(() => new HackersGame(uid, matchMedia("(pointer: coarse)").matches));
  const s = useSyncExternalStore(game.subscribe, game.snapshot);
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    game.whenCleared(onCleared);
  }, [game, onCleared]);

  // The scene draws behind everything; `view` marks the part of the screen that must stay clear for it.
  const fit = useCallback(() => {
    const r = root.current?.getBoundingClientRect();
    const v = view.current?.getBoundingClientRect();
    if (!r || !v || r.width < 1 || v.width < 1 || v.height < 1) return;
    const region: Region = { x: v.left - r.left, y: v.top - r.top, w: v.width, h: v.height };
    game.fit(r.width, r.height, region);
  }, [game]);

  useEffect(() => {
    let scene: JailScene | null = null;
    let frame = 0;
    try {
      const small = matchMedia("(pointer: coarse), (max-width: 899px)").matches;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
      scene = new JailScene(canvas.current!, small, calm);
      game.attach(scene);
      fit();
      scene.start();
    } catch (e) {
      // No 3D on this device: the questions still work without it.
      console.warn("3D scene is off:", e);
      frame = requestAnimationFrame(() => setFlat(true));
    }
    game.start();
    const ro = new ResizeObserver(fit);
    ro.observe(root.current!);
    ro.observe(view.current!);
    if (location.hostname === "localhost") (window as unknown as { hk: HackersGame }).hk = game;
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      game.stop();
      game.attach(null);
      scene?.dispose();
    };
  }, [game, fit]);
  useLayoutEffect(fit, [fit, s.phase]);

  // Follow the on-screen keyboard on phones.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;
    const full = window.innerHeight;
    const on = () => {
      root.current?.style.setProperty("--vh", `${vv.height}px`);
      root.current?.classList.toggle("keys-up", vv.height < Math.max(full, window.innerHeight) * 0.78);
      window.scrollTo(0, 0);
    };
    on();
    vv.addEventListener("resize", on);
    return () => vv.removeEventListener("resize", on);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = game.state;
      if (e.key === "Escape") {
        if (st.phase === "play") game.pause();
        else if (st.phase === "paused") game.resume();
      } else if (st.phase === "play" && game.task.k === "mcq" && /^[1-4]$/.test(e.key)) void game.pick(+e.key - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game]);

  const playing = s.phase !== "lobby";
  const danger = playing && !s.progress.practice ? Math.max(0, 1 - s.left / s.total - 0.55) / 0.45 : 0;

  return (
    <div ref={root} className={`hk ${playing ? "is-play" : "is-lobby"} ${s.touch ? "is-touch" : ""} ${flat ? "is-flat" : ""}`} data-stamp={s.stamp} data-phase={s.phase}>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="hk-vignette" style={{ opacity: s.phase === "falling" || s.phase === "caught" ? 1 : danger }} aria-hidden="true" />
      <div ref={view} className="hk-view" aria-hidden="true" />
      {playing ? <Play game={game} s={s} /> : <Lobby game={game} s={s} uid={uid} />}
      {s.phase === "paused" && (
        <Panel title="Paused">
          <p>The zombies are frozen. Take a breath.</p>
          <button className="hk-go" autoFocus onClick={() => game.resume()}>Keep hacking</button>
          <button className="hk-alt" onClick={() => game.lobby()}>Leave this cell</button>
        </Panel>
      )}
      {s.phase === "won" && <Won game={game} s={s} uid={uid} />}
      {s.phase === "caught" && <Caught game={game} s={s} />}
    </div>
  );
}

function Panel({ title, children, tone = "" }: { title: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className="hk-over">
      <div className={`hk-panel ${tone}`} role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function Settings({ game, s }: { game: HackersGame; s: State }) {
  return (
    <div className="hk-set">
      <button role="switch" aria-checked={!s.progress.mute} onClick={() => game.setting({ mute: !s.progress.mute })}>Sound</button>
      <button role="switch" aria-checked={!s.progress.practice} onClick={() => game.setting({ practice: !s.progress.practice })}>Timer</button>
    </div>
  );
}

function PyState({ game, s }: { game: HackersGame; s: State }) {
  if (s.py === "ready") return <span className="hk-py ok">Python is ready</span>;
  if (s.py === "loading") return <span className="hk-py">Loading Python…</span>;
  return (
    <span className="hk-py bad">
      Python did not load. <button onClick={() => game.retryPython()}>Try again</button>
    </span>
  );
}

function Lobby({ game, s, uid }: { game: HackersGame; s: State; uid?: string }) {
  const [block, setBlock] = useState(Math.floor((s.level - 1) / 10));
  const { open, stars } = s.progress;
  const done = Object.keys(stars).length;
  const lv = LEVELS[s.level - 1];
  return (
    <div className="hk-lobby">
      <header>
        <Link href={uid ? "/dashboard" : "/"} className="hk-back">{uid ? "Dashboard" : "Home"}</Link>
        <Settings game={game} s={s} />
      </header>
      <div className="hk-title">
        <h1>Hackers Lobby</h1>
        <p>You are locked in a stone prison and the zombies are awake. Every door opens with Python. Escape all 100 cells.</p>
      </div>
      <div className="hk-map">
        <div className="hk-blocks" role="tablist" aria-label="Topics">
          {BLOCKS.map((b, i) => (
            <button key={b} role="tab" aria-selected={i === block} onClick={() => setBlock(i)}>{b}</button>
          ))}
        </div>
        <div className="hk-cells">
          {Array.from({ length: 10 }, (_, i) => block * 10 + i + 1).map((n) => {
            const locked = game.locked(n);
            return (
              <button key={n} disabled={locked} aria-pressed={n === s.level} aria-label={`Level ${n}, ${LEVELS[n - 1].title}${locked ? ", locked" : ""}`} onClick={() => game.choose(n)}>
                <b>{n}</b>
                {stars[n] ? <Stars n={stars[n]} /> : <span>{locked ? "Locked" : "Open"}</span>}
              </button>
            );
          })}
        </div>
        <div className="hk-brief">
          <div>
            <h2>Level {s.level}: {lv.title}</h2>
            <p>{lv.lesson}</p>
          </div>
          <button className="hk-go" onClick={() => game.enter()}>{stars[s.level] ? "Play again" : "Enter the cell"}</button>
        </div>
        <footer>
          <PyState game={game} s={s} />
          <span>{done} of 100 cleared</span>
        </footer>
        {!uid && open > GUEST_LEVELS && (
          <p className="hk-note"><Link href="/login">Log in or create an account</Link> to open level {GUEST_LEVELS + 1} and keep your progress.</p>
        )}
      </div>
    </div>
  );
}

function Play({ game, s }: { game: HackersGame; s: State }) {
  const lv = LEVELS[s.level - 1];
  const t = game.task;
  const live = s.phase === "play" || s.phase === "paused";
  const metres = Math.max(1, Math.round((s.left / s.total) * 30));
  const low = !s.progress.practice && s.left / s.total < 0.3;
  const logBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    logBox.current?.scrollIntoView({ block: "nearest" });
  }, [s.log]);
  return (
    <>
      <div className="hk-hud">
        <div className="hk-where">
          <b>Level {s.level}</b>
          <span>{lv.title}</span>
        </div>
        <button className="hk-pause" onClick={() => game.pause()} aria-label="Pause">
          <svg viewBox="0 0 24 24"><path d="M7 4h4v16H7zM13 4h4v16h-4z" /></svg>
        </button>
      </div>
      <div className={`hk-meter ${low ? "is-low" : ""}`}>
        {s.progress.practice ? (
          <span>Timer is off. The zombies wait.</span>
        ) : (
          <>
            <span>Zombies <b>{metres} m</b> away</span>
            <time>{clock(Math.ceil(s.left))}</time>
            <i style={{ transform: `scaleX(${s.left / s.total})` }} />
          </>
        )}
      </div>
      <section className="hk-term" aria-label="Hacker terminal">
        <div className="hk-bar">
          <span className="hk-path">cell-{String(s.level).padStart(3, "0")}/lock-{Math.min(s.at + 1, 4)}</span>
          <span className="hk-locks" role="img" aria-label={`${s.solved} of 4 locks open`}>
            {[0, 1, 2, 3].map((i) => <i key={i} className={i < s.solved ? "on" : i === s.at ? "now" : ""} />)}
          </span>
        </div>
        <div className="hk-body" key={`${s.level}-${s.at}`}>
          <p className="hk-tip"><b>Skill</b> {lv.lesson}</p>
          {t.k === "mcq" ? (
            <>
              <p className="hk-ask">{t.q}</p>
              {t.code && <pre className="hk-show" tabIndex={0}><Highlight code={t.code} /></pre>}
              <div className="hk-opts">
                {t.options.map((o, i) => (
                  <button key={o} disabled={!live || s.tried.includes(i)} className={s.picked && i === t.a ? "is-right" : s.tried.includes(i) ? "is-wrong" : ""} onClick={() => void game.pick(i)}>
                    <kbd>{i + 1}</kbd>
                    <span>{o}</span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p className="hk-ask">{t.task}</p>
              {t.tests && s.log.length === 0 && (
                <p className="hk-eg">Example: <code>{t.tests[0][0].length < 70 ? t.tests[0][0] : "the test"}</code> gives <code>{t.tests[0][1]}</code></p>
              )}
              <CodeEditor key={`${s.level}-${s.at}`} task={t} code={s.code} busy={s.busy || !live} touch={s.touch} onChange={(c) => game.setCode(c)} onRun={() => void game.submit()} />
            </>
          )}
          <div className="hk-log" role="status">
            {s.log.map((l, i) => <p key={i} className={l.c}>{l.t}</p>)}
            <div ref={logBox} />
          </div>
        </div>
        {t.k === "code" && (
          <div className="hk-run">
            <button className="hk-go" disabled={s.busy || !live || s.py === "failed"} onClick={() => void game.submit()}>{s.busy ? "Analyzing…" : s.py === "loading" ? "Python is loading…" : "Hack the lock"}</button>
            {!s.touch && <span>{t.sol.includes("\n") || t.start.includes("\n") ? <><kbd>Ctrl</kbd> <kbd>Enter</kbd> to run</> : <><kbd>Enter</kbd> to run</>}</span>}
            {s.py === "failed" && <PyState game={game} s={s} />}
          </div>
        )}
        <div className="hk-stamp" aria-hidden="true">
          {s.stamp === "ok" ? "Access granted" : s.stamp === "bad" ? "Access denied" : ""}
        </div>
      </section>
    </>
  );
}

function Won({ game, s, uid }: { game: HackersGame; s: State; uid?: string }) {
  const last = s.level === 100;
  const wall = !uid && s.level >= GUEST_LEVELS;
  return (
    <Panel title={last ? "You escaped the prison" : "Door open"} tone="is-good">
      <Stars n={s.stars} />
      <p>
        {last
          ? "All 100 cells are behind you: Python from the first print to data structures and algorithms. That took real work."
          : s.mistakes === 0 ? `Level ${s.level} cleared with no mistakes.` : `Level ${s.level} cleared with ${s.mistakes} ${s.mistakes === 1 ? "mistake" : "mistakes"}.`}
      </p>
      {!last && !wall && <p className="hk-nextup">Next: {LEVELS[s.level].title}</p>}
      {wall ? (
        <Link className="hk-go" href="/login">Create an account to continue</Link>
      ) : (
        <button className="hk-go" autoFocus onClick={() => game.next()}>{last ? "Back to the lobby" : "Run to the next cell"}</button>
      )}
      {!last && <button className="hk-alt" onClick={() => game.lobby()}>Back to the lobby</button>}
    </Panel>
  );
}

function Caught({ game, s }: { game: HackersGame; s: State }) {
  const t = game.task;
  return (
    <Panel title="They got you" tone="is-bad">
      <p>You keep the {s.solved === 1 ? "lock" : "locks"} you opened: {s.solved} of 4. Your code is saved too.</p>
      {s.showAnswer ? (
        <pre className="hk-show" tabIndex={0}>{t.k === "mcq" ? `${t.options[t.a]}\n\n${t.why}` : <Highlight code={t.sol} />}</pre>
      ) : (
        <button className="hk-alt" onClick={() => game.reveal()}>Show me the answer</button>
      )}
      <button className="hk-go" autoFocus onClick={() => game.again()}>Try again</button>
      <button className="hk-alt" onClick={() => game.lobby()}>Back to the lobby</button>
    </Panel>
  );
}
