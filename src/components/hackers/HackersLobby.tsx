"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import CodeEditor, { Highlight } from "./CodeEditor";
import { WEAPONS } from "./effects";
import { paintGlass } from "./gore";
import { GUEST_LEVELS, HackersGame, HEARTS, PRICE, type Power, type State } from "./game";
import { BLOCKS, LEVELS } from "./levels";
import { BADGES, rank, XP_EACH } from "./progress";
import { JailScene, loadCast, type Region } from "./scene";
import { isBoss, PLACES, placeOf } from "./worlds";
import "@fontsource/chakra-petch/latin-600.css";
import "@fontsource/chakra-petch/latin-700.css";
import "./hackers.css";

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const three = (n: number) => String(n).padStart(3, "0");
const ICONS = {
  map: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  bolt: "M13 2 4 14h6l-1 8 9-12h-6z",
  cup: "M7 3h10v2h4v3a5 5 0 0 1-4.6 5A5 5 0 0 1 13 15.9V18h4v3H7v-3h4v-2.1A5 5 0 0 1 7.6 13 5 5 0 0 1 3 8V5h4zm0 4H5v1a3 3 0 0 0 2 2.8zm10 0v3.8A3 3 0 0 0 19 8V7z",
  gear: "M10.3 2h3.4l.5 2.6 1.9.8 2.2-1.5 2.4 2.4-1.5 2.2.8 1.9 2.6.5v3.4l-2.6.5-.8 1.9 1.5 2.2-2.4 2.4-2.2-1.5-1.9.8-.5 2.6h-3.4l-.5-2.6-1.9-.8-2.2 1.5-2.4-2.4 1.5-2.2-.8-1.9L1.4 14v-3.4l2.6-.5.8-1.9L3.300 6 5.700 3.600l2.200 1.500 1.900-.8zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
  heart: "M12 21 3.500 12.500A5.500 5.500 0 0 1 12 5.600a5.500 5.500 0 0 1 8.500 6.900z",
  coin: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.900V19h-2v-1.100c-1.700-.3-2.800-1.400-2.900-3h2c.1.800.8 1.300 1.900 1.300s1.800-.5 1.800-1.200c0-.8-.6-1.100-2.200-1.500-2-.4-3.300-1.100-3.300-3 0-1.500 1.100-2.600 2.700-2.900V6.500h2v1.100c1.600.4 2.600 1.500 2.700 3h-2c-.1-.8-.7-1.300-1.700-1.300s-1.700.4-1.700 1.100c0 .8.8 1 2.300 1.400 2 .5 3.200 1.200 3.200 3 0 1.700-1.100 2.800-2.800 3.100z",
  hint: "M12 2a7 7 0 0 0-4 12.700V17h8v-2.300A7 7 0 0 0 12 2zM9 19h6v2H9z",
  freeze: "M11 2h2v4.200l2.600-2.600L17 5l-4 4v2h2l4-4 1.400 1.400L17.800 11H22v2h-4.200l2.600 2.600L19 17l-4-4h-2v2l4 4-1.400 1.400L13 17.800V22h-2v-4.200l-2.600 2.600L7 19l4-4v-2H9l-4 4-1.400-1.400L6.200 13H2v-2h4.200L3.600 8.400 5 7l4 4h2V9L7 5l1.400-1.400L11 6.200z",
  check: "m9.500 18.500-6-6 2.100-2.100 3.900 3.900 8.900-8.900 2.100 2.100z",
  clock: "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 11H7v-2h4V5h2z",
  lock: "M7 10V7a5 5 0 0 1 10 0v3h2v11H5V10zm2 0h6V7a3 3 0 0 0-6 0z",
};
const Icon = ({ i }: { i: keyof typeof ICONS }) => <svg className="hk-i" viewBox="0 0 24 24" aria-hidden="true"><path fillRule="evenodd" d={ICONS[i]} /></svg>;
const Hearts = ({ n }: { n: number }) => (
  <span className="hk-hearts" role="img" aria-label={`${n} of ${HEARTS} hearts`}>
    {Array.from({ length: HEARTS }, (_, i) => <span key={i} className={i < n ? "on" : ""}><Icon i="heart" /></span>)}
  </span>
);
const Coins = ({ n }: { n: number }) => <span className="hk-coins" aria-label={`${n} coins`}><Icon i="coin" />{n}</span>;
const POWERS: { id: Power; name: string; text: string }[] = [
  { id: "hint", name: "Hint", text: "Removes one wrong answer, or shows one line of code you need." },
  { id: "freeze", name: "Freeze", text: "Turns the zombies and the clock to ice for 20 seconds." },
  { id: "heart", name: "Heart", text: "Gives back one lost heart." },
];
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
    let off = false;
    const open = async () => {
      try {
        const small = matchMedia("(pointer: coarse), (max-width: 899px)").matches;
        const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
        const cast = await loadCast();
        if (off || !canvas.current) return;
        scene = new JailScene(canvas.current, cast, small, calm);
        game.attach(scene);
        fit();
        scene.start();
        if (location.hostname === "localhost") (window as unknown as { hkScene: JailScene }).hkScene = scene;
      } catch (e) {
        // No 3D on this device: the questions still work without it.
        console.warn("3D scene is off:", e);
        if (!off) setFlat(true);
      }
    };
    void open();
    game.start();
    const ro = new ResizeObserver(fit);
    ro.observe(root.current!);
    ro.observe(view.current!);
    if (location.hostname === "localhost") (window as unknown as { hk: HackersGame }).hk = game;
    return () => {
      off = true;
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
      } else if (st.phase === "play" && game.task.k === "mcq" && !e.ctrlKey && !e.metaKey) {
        const i = "1234".includes(e.key) ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase());
        if (e.key.length === 1 && i >= 0) void game.pick(i);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game]);

  const playing = s.phase !== "lobby";
  const danger = playing && !s.progress.practice ? Math.max(0, 1 - s.left / s.total - 0.55) / 0.45 : 0;

  return (
    <div ref={root} className={`hk ${playing ? "is-play" : "is-lobby"} ${s.touch ? "is-touch" : ""} ${flat ? "is-flat" : ""}`} data-stamp={s.stamp} data-phase={s.phase}>
      <canvas ref={canvas} className="hk-3d" aria-hidden="true" />
      <div className="hk-vignette" style={{ opacity: s.phase === "falling" || s.phase === "caught" ? 0.5 : danger * 0.8 }} aria-hidden="true" />
      {playing && s.hurt > 0 && <Splatter key={`${s.level}-${s.hurt}`} n={s.hurt} heavy={s.phase === "falling" || s.phase === "caught"} />}
      <div ref={view} className="hk-view" aria-hidden="true" />
      {playing ? <Play game={game} s={s} /> : <Lobby game={game} s={s} uid={uid} />}
      {s.phase === "paused" && (
        <Panel title="Paused">
          <p>The zombies are frozen. Take a breath.</p>
          <button className="hk-go" autoFocus onClick={() => game.resume()}>Keep hacking</button>
          <Settings game={game} s={s} />
          <button className="hk-alt" onClick={() => game.lobby()}>Leave this level</button>
        </Panel>
      )}
      {s.phase === "won" && <Won game={game} s={s} uid={uid} />}
      {s.phase === "caught" && <Caught game={game} s={s} />}
    </div>
  );
}

/** Blood on the glass after a hit. It runs down and fades. */
function Splatter({ n, heavy }: { n: number; heavy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    let raf = 0;
    const from = performance.now();
    const draw = (now: number) => {
      const u = Math.min(1, (now - from) / 1800);
      paintGlass(c, n, heavy, u);
      if (u < 1) raf = requestAnimationFrame(draw);
    };
    draw(from);
    return () => cancelAnimationFrame(raf);
  }, [n, heavy]);
  return <canvas ref={ref} className={`hk-blood ${heavy ? "is-heavy" : ""}`} aria-hidden="true" />;
}

function Panel({ title, children, tone = "" }: { title: string; children: React.ReactNode; tone?: string }) {
  return (
    <div className={`hk-over ${tone}`}>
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

const TABS = [["Missions", "map"], ["Power-ups", "bolt"], ["Achievements", "cup"], ["Settings", "gear"]] as const;
function Lobby({ game, s, uid }: { game: HackersGame; s: State; uid?: string }) {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("Missions");
  const { open, stars, coins } = s.progress;
  const done = Object.keys(stars).length;
  const { lv, into } = rank(s.progress);
  return (
    <div className="hk-lobby">
      <header>
        <Link href={uid ? "/dashboard" : "/"} className="hk-back">{uid ? "Dashboard" : "Home"}</Link>
        <div className="hk-me">
          <b>Lv. {lv}</b>
          <span className="hk-xp" role="img" aria-label={`${into} of 100 XP`}><i style={{ width: `${into}%` }} /><em>{into} / 100 XP</em></span>
          <Coins n={coins} />
        </div>
      </header>
      <div className="hk-title">
        <p className="hk-brand">Lernvo AI Hackers Lobby</p>
        <h1>Python Apocalypse</h1>
        <p>Every gate opens with Python. Solve the code, free the prisoners and escape 100 levels before the zombies reach you.</p>
      </div>
      <div className="hk-dock">
        <nav className="hk-nav" aria-label="Game menu">
          {TABS.map(([name, icon]) => (
            <button key={name} aria-pressed={tab === name} onClick={() => setTab(name)}><Icon i={icon} />{name}</button>
          ))}
        </nav>
        <section className="hk-map" aria-label={tab}>
          {tab === "Missions" && <Missions game={game} s={s} />}
          {tab === "Power-ups" && (
            <ul className="hk-cards">
              {POWERS.map((p) => (
                <li key={p.id} className={`is-${p.id}`}><Icon i={p.id} /><div><b>{p.name}</b><p>{p.text}</p></div><Coins n={PRICE[p.id]} /></li>
              ))}
              <li><Icon i="coin" /><div><b>How to earn coins</b><p>50 for a new level, 150 for beating a boss and 10 for playing a level again. Use power-ups while you play.</p></div></li>
            </ul>
          )}
          {tab === "Achievements" && (
            <ul className="hk-cards is-badges">
              {BADGES.map((b) => (
                <li key={b.name} className={b.done(s.progress) ? "on" : ""}><Icon i={b.done(s.progress) ? "cup" : "lock"} /><div><b>{b.name}</b><p>{b.how}</p></div></li>
              ))}
            </ul>
          )}
          {tab === "Settings" && (
            <div className="hk-options">
              <Settings game={game} s={s} />
              <p>With the timer off you can practise slowly: the zombies wait and you do not lose hearts.</p>
            </div>
          )}
          <footer>
            <PyState game={game} s={s} />
            <span>{done} of 100 cleared</span>
          </footer>
          {!uid && open > GUEST_LEVELS && (
            <p className="hk-note"><Link href="/login">Log in or create an account</Link> to open level {GUEST_LEVELS + 1} and keep your progress.</p>
          )}
        </section>
      </div>
    </div>
  );
}

function Missions({ game, s }: { game: HackersGame; s: State }) {
  const [block, setBlock] = useState(Math.floor((s.level - 1) / 10));
  const { stars } = s.progress;
  const lv = LEVELS[s.level - 1];
  const place = PLACES[placeOf(s.level)];
  return (
    <>
      <div className="hk-blocks" role="tablist" aria-label="Topics">
        {BLOCKS.map((b, i) => (
          <button key={b} role="tab" aria-selected={i === block} onClick={() => setBlock(i)}>{b}</button>
        ))}
      </div>
      <div className="hk-cells">
        {Array.from({ length: 10 }, (_, i) => block * 10 + i + 1).map((n) => {
          const locked = game.locked(n);
          return (
            <button key={n} disabled={locked} className={isBoss(n) ? "is-boss" : ""} aria-pressed={n === s.level} aria-label={`Level ${n}, ${LEVELS[n - 1].title}, ${PLACES[placeOf(n)].name}${locked ? ", locked" : ""}`} onClick={() => game.choose(n)}>
              <b>{n}</b>
              <span>{PLACES[placeOf(n)].name}</span>
              {stars[n] ? <Stars n={stars[n]} /> : locked ? <Icon i="lock" /> : <em>Open</em>}
            </button>
          );
        })}
      </div>
      <div className="hk-brief">
        <div>
          <h2>Level {three(s.level)}: {lv.title}</h2>
          <p>{lv.lesson}</p>
          <p className="hk-where2"><b>{place.name}</b> Danger: {place.danger.replace("Boss: ", "")}. Way out: {place.way}.</p>
        </div>
        <button className="hk-go" onClick={() => game.enter()}>{stars[s.level] ? "Play again" : "Start mission"}</button>
      </div>
    </>
  );
}

function Play({ game, s }: { game: HackersGame; s: State }) {
  const lv = LEVELS[s.level - 1];
  const t = game.task;
  const live = s.phase === "play" || s.phase === "paused";
  const low = !s.progress.practice && s.left / s.total < 0.3;
  const place = PLACES[placeOf(s.level)];
  const [tab, setTab] = useState<"out" | "tests">("out");
  const logBox = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (s.log.length) logBox.current?.scrollIntoView({ block: "nearest" });
  }, [s.log]);
  return (
    <>
      <div className="hk-hud">
        <button className="hk-pause" onClick={() => game.pause()} aria-label="Pause">
          <svg viewBox="0 0 24 24"><path d="M7 4h4v16H7zM13 4h4v16h-4z" /></svg>
        </button>
        <div className="hk-where">
          <b>Level {three(s.level)}</b>
          <span>{place.name}</span>
        </div>
        <div className="hk-stat">
          {!s.progress.practice && <Hearts n={s.hearts} />}
          <Coins n={s.progress.coins} />
        </div>
      </div>
      {isBoss(s.level) && (
        <div className="hk-boss" role="img" aria-label={`Zombie King: ${4 - s.solved} of 4 health left`}>
          <b>Zombie King</b>
          <span>{[0, 1, 2, 3].map((i) => <i key={i} className={i < 4 - s.solved ? "on" : ""} />)}</span>
        </div>
      )}
      <div className="hk-foot">
        <div className={`hk-meter ${low ? "is-low" : ""} ${s.ice > 0 ? "is-ice" : ""}`}>
          {s.progress.practice ? (
            <span>Timer is off. The zombies wait.</span>
          ) : (
            <>
              <span><Icon i={s.ice > 0 ? "freeze" : "clock"} />{s.ice > 0 ? `Frozen for ${Math.ceil(s.ice)} s` : low ? "They are here!" : "Time left"}</span>
              <time>{clock(Math.ceil(s.left)).padStart(5, "0")}</time>
              <i style={{ transform: `scaleX(${s.left / s.total})` }} />
            </>
          )}
        </div>
        <div className="hk-powers">
          {POWERS.map((p) => (
            <button key={p.id} className={`is-${p.id}`} disabled={!game.canUse(p.id)} title={p.text} aria-label={`${p.name}, ${PRICE[p.id]} coins. ${p.text}`} onClick={() => game.use(p.id)}>
              <Icon i={p.id} /><span>{p.name}</span><em>{PRICE[p.id]}</em>
            </button>
          ))}
        </div>
      </div>
      <section className="hk-term" aria-label="Hacker terminal">
        <div className="hk-bar">
          <div className="hk-mission"><b>{lv.title}</b><span>Unlock {place.way.split(",")[0]}</span></div>
          <ol className="hk-steps" aria-label={`${s.solved} of 4 locks open`}>
            {lv.tasks.map((q, i) => (
              <li key={i} className={i < s.solved ? "on" : i === s.at ? "now" : ""}><i>{i < s.solved ? <Icon i="check" /> : i + 1}</i>{q.k === "mcq" ? "Quiz" : "Code"}</li>
            ))}
          </ol>
        </div>
        <div className="hk-body" key={`${s.level}-${s.at}`}>
          <p className="hk-tip"><b>Skill</b> {lv.lesson}</p>
          {t.k === "mcq" ? (
            <>
              <p className="hk-ask">{t.q}</p>
              {t.code && <pre className="hk-show" tabIndex={0}><Highlight code={t.code} /></pre>}
              <div className="hk-opts">
                {t.options.map((o, i) => (
                  <button key={o} data-key={"abcd"[i]} disabled={!live || s.tried.includes(i)} className={s.picked && i === t.a ? "is-right" : s.tried.includes(i) ? "is-wrong" : ""} onClick={() => void game.pick(i)}>
                    <kbd>{"ABCD"[i]}</kbd>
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
              <CodeEditor key={`${s.level}-${s.at}`} task={t} code={s.code} busy={s.busy || !live} touch={s.touch} onChange={(c) => game.setCode(c)} onRun={() => (setTab("out"), void game.submit())} />
            </>
          )}
          {t.k === "code" && (
            <div className="hk-tabs" role="tablist" aria-label="Result">
              <button role="tab" aria-selected={tab === "out"} onClick={() => setTab("out")}>Output</button>
              <button role="tab" aria-selected={tab === "tests"} onClick={() => setTab("tests")}>Test cases</button>
            </div>
          )}
          {t.k === "code" && tab === "tests" && (
            <div className="hk-log">
              {t.tests ? t.tests.map(([q, a]) => <p key={q} className="dim">{q} should give {a}</p>) : <p className="dim">{`Your code should print:\n${t.out}`}</p>}
            </div>
          )}
          <div className="hk-log" role="status" hidden={t.k === "code" && tab === "tests"}>
            {t.k === "code" && s.log.length === 0 && <p className="dim">Press Run to try your code. It is free. Submit opens the lock.</p>}
            {s.log.map((l, i) => <p key={i} className={l.c}>{l.t}</p>)}
            <div ref={logBox} />
          </div>
        </div>
        {t.k === "code" && (
          <div className="hk-run">
            <button className="hk-try" disabled={s.busy || !live || s.py !== "ready"} onClick={() => (setTab("out"), void game.trial())}>Run</button>
            <button className="hk-go" disabled={s.busy || !live || s.py === "failed"} onClick={() => (setTab("out"), void game.submit())}>{s.busy ? "Checking…" : s.py === "loading" ? "Python is loading…" : "Submit"}</button>
            {!s.touch && <span>{t.sol.includes("\n") || t.start.includes("\n") ? <><kbd>Ctrl</kbd> <kbd>Enter</kbd> to submit</> : <><kbd>Enter</kbd> to submit</>}</span>}
            {s.py === "failed" && <PyState game={game} s={s} />}
          </div>
        )}
        <div className="hk-stamp" aria-hidden="true">
          {s.stamp === "ok" ? WEAPONS[(s.solved + 3) % 4] : s.stamp === "bad" ? "Access denied" : ""}
        </div>
      </section>
    </>
  );
}

function Won({ game, s, uid }: { game: HackersGame; s: State; uid?: string }) {
  const last = s.level === 100;
  const wall = !uid && s.level >= GUEST_LEVELS;
  return (
    <Panel title={last ? "You escaped them all" : "Mission complete"} tone="is-good">
      <Stars n={s.stars} />
      <p>
        {last
          ? "All 100 levels are behind you: Python from the first print to data structures and algorithms. That took real work."
          : `Level ${three(s.level)} cleared${isBoss(s.level) ? ", and the Zombie King is down" : ""}. ${s.mistakes === 0 ? "No mistakes!" : `${s.mistakes} ${s.mistakes === 1 ? "mistake" : "mistakes"}.`}`}
      </p>
      <div className="hk-prize">
        {s.won.first && <span className="hk-gain">+{XP_EACH} XP</span>}
        <span className="hk-gain is-coin"><Icon i="coin" />+{s.won.coins} coins</span>
      </div>
      {!last && !wall && <p className="hk-nextup">Next: {PLACES[placeOf(s.level + 1)].name}, {LEVELS[s.level].title}</p>}
      {wall ? (
        <Link className="hk-go" href="/login">Create an account to continue</Link>
      ) : (
        <button className="hk-go" autoFocus onClick={() => game.next()}>{last ? "Back to the lobby" : "Next level"}</button>
      )}
      {!last && <button className="hk-alt" onClick={() => game.lobby()}>Back to the lobby</button>}
    </Panel>
  );
}

function Caught({ game, s }: { game: HackersGame; s: State }) {
  const t = game.task;
  return (
    <Panel title="Mission failed" tone="is-bad">
      <p>{s.outOf === "hearts" ? "You ran out of hearts." : "The zombies reached you."} You keep the locks you opened, {s.solved} of 4, and your code is saved.</p>
      {s.showAnswer ? (
        <pre className="hk-show" tabIndex={0}>{t.k === "mcq" ? `${t.options[t.a]}\n\n${t.why}` : <Highlight code={t.sol} />}</pre>
      ) : (
        <button className="hk-alt" onClick={() => game.reveal()}>Show me the answer</button>
      )}
      <button className="hk-go" autoFocus onClick={() => game.again()}>Retry</button>
      <button className="hk-alt" onClick={() => game.lobby()}>Back to the lobby</button>
    </Panel>
  );
}
