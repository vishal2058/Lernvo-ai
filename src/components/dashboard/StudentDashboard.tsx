"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type MouseEvent } from "react";
import Link from "next/link";
import CourseCatalog, { CourseMark } from "@/components/courses/CourseCatalog";
import { setPref, usePref } from "@/components/home/prefs";
import { useSite } from "@/components/site/SiteData";
import Sheet from "@/components/study/Sheet";
import { chapterCount, COURSE_IDS, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { courseHref } from "@/lib/python-course/info";
import { adoptGuest, chaptersDone, coursePercent, GOALS, levelOf, streakOf, todayOf, useStudy, XP, type StudyApi } from "@/lib/study";
import { MENU, OLD_VIEWS, PREFIX, TABS, TILES, TOOL_NAMES, VIEWS, type Tool, type View } from "./data";
import Hero from "./Hero";
import { Icon } from "./icons";
import { nextStep, type ChapterInfo, type NextStep } from "./nextStep";
import { Bar, Panel, Pic, plural } from "./parts";
import Report, { Path, Performance } from "./Report";
import { Certificates, Community, CoursePick, EventRow, LobbyCard, PracticeRoom, Tests, upcoming, Workshops, type Contact, type Event } from "./Screens";
import { useFocusTimer, type FocusTimer } from "./useFocusTimer";
import { Assignments, Projects } from "./Work";
import "./dashboard.css";

type Props = {
  uid: string;
  name: string;
  email?: string;
  photo?: string | null;
  admin?: boolean;
  chapters: Record<CourseId, ChapterInfo[]>;
  workshops: Event[];
  contact: Contact;
  onLogout: () => void;
};

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};
const readPlace = () => (location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : "");

// Day or night. The dashboard starts in day colours until the student chooses.
const onTheme = (cb: () => void) => {
  window.addEventListener("lernvo-prefs", cb);
  return () => window.removeEventListener("lernvo-prefs", cb);
};
const isDay = () => document.documentElement.dataset.front === "day";
const showDay = (day: boolean) => {
  if (day) document.documentElement.dataset.front = "day";
  else delete document.documentElement.dataset.front;
};
const flipTheme = () => {
  const day = !isDay();
  showDay(day);
  setPref("dark", !day);
};
const chosen = () => {
  try {
    return localStorage.getItem("lernvo-theme");
  } catch {
    return null;
  }
};

/** Every tap answers like a drop on water: two rings and a tiny vibration. No sound for now. */
function useWater() {
  const pool = useRef<HTMLDivElement>(null);
  const onClickCapture = (e: MouseEvent) => {
    if (!e.clientX || !(e.target as Element).closest?.("a, button")) return;
    navigator.vibrate?.(8);
    const root = document.documentElement;
    if (!pool.current || root.classList.contains("calm") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const drop = document.createElement("i");
    drop.style.left = `${e.clientX}px`;
    drop.style.top = `${e.clientY}px`;
    pool.current.append(drop);
    setTimeout(() => drop.remove(), 750);
  };
  return { pool, onClickCapture };
}

export default function StudentDashboard({ uid, name, email, photo, admin, chapters, workshops, contact, onLogout }: Props) {
  const { isOpen } = useSite();
  const games = isOpen("/play");
  const study = useStudy(uid);
  const [place, sub = ""] = useSyncExternalStore(onHash, readPlace, () => "").split("/");
  const view: View = place in VIEWS ? (place as View) : (OLD_VIEWS[place] ?? "home");
  const day = useSyncExternalStore(onTheme, isDay, () => true);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const top = useRef<HTMLElement>(null);
  const drawer = useRef<HTMLDialogElement>(null);
  const { pool, onClickCapture } = useWater();
  const course = isLessonCourse(study.course) ? study.course : "python";
  const next = nextStep(study, course, chapters[course]);

  const timer = useFocusTimer((minutes) => {
    study.addFocus(minutes);
    setTool("focus");
  });

  // Keep what was saved or solved before logging in.
  useEffect(() => adoptGuest(uid), [uid]);

  useEffect(() => {
    if (chosen()) return;
    showDay(true);
    window.dispatchEvent(new Event("lernvo-prefs"));
    return () => {
      if (!chosen()) showDay(false);
    };
  }, []);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!top.current?.contains(e.target as Node)) setAlertsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAlertsOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    drawer.current?.close();
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view, sub]);

  // Match the phone's status bar and the area behind the page.
  useEffect(() => {
    const color = day ? "#d3e5ff" : "#000000";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    document.body.style.background = color;
    return () => {
      document.body.style.background = "";
    };
  }, [day]);

  const openTool = (t: Tool) => {
    drawer.current?.close();
    setTool(t);
  };

  const today = todayOf(study.log);
  const openTasks = study.tasks.filter((t) => !t.done).length;
  const dated = upcoming(workshops).filter((w) => w.date);
  const alerts = [
    { title: next.title, text: next.nudge, href: next.href },
    ...dated.slice(0, 1).map((w) => ({ title: `${w.name} workshop`, text: "Coming up. Tap to join.", href: `${PREFIX}workshops` })),
    ...(today.q < GOALS.q ? [{ title: "Today's questions", text: `${today.q} of ${GOALS.q} done`, href: `${PREFIX}practice` }] : []),
    ...(openTasks ? [{ title: `${plural(openTasks, "task")} to finish`, text: "Open your list", href: `${PREFIX}profile` }] : []),
  ];

  const face = photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt="" referrerPolicy="no-referrer" />
  ) : (
    name.charAt(0).toUpperCase()
  );
  const brand = (
    <Link href="/" className="sd-brand" aria-label="Lernvo AI, website home page">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/front/logo-blue.webp" alt="" width={44} height={28} />
      <b>Lernvo AI</b>
    </Link>
  );
  const at = (id: View) => (view === id ? { className: "is-on", "aria-current": "page" as const } : {});
  const menu = (
    <>
      {MENU.map((g) => (
        <nav key={g.title} className="sd-menu" aria-label={g.title}>
          <h2>{g.title}</h2>
          {g.items.map((v) => <a key={v.id} href={`${PREFIX}${v.id}`} onClick={() => drawer.current?.close()} {...at(v.id)}><Icon name={v.icon} /> {v.label}</a>)}
        </nav>
      ))}
      {games && (
        <nav className="sd-menu" aria-label="Play">
          <h2>Play</h2>
          <Link href="/play/hackers" className="sd-hack"><Pic name="lobby" size={34} /> Hackers Lobby</Link>
          <Link href="/play"><Icon name="gamepad" /> Games</Link>
        </nav>
      )}
      <div className="sd-menu" role="group" aria-label="Tools">
        <h2>Tools</h2>
        <button onClick={() => openTool("focus")}><Icon name="clock" /> Focus timer</button>
        <button onClick={() => openTool("notes")}><Icon name="book" /> Notes</button>
        <a href={`${PREFIX}profile`} onClick={() => drawer.current?.close()} {...at("profile")}><Icon name="gear" /> Settings</a>
        {admin && <Link href="/admin"><Icon name="shield" /> Admin panel</Link>}
        <Link href="/"><Icon name="home" /> Website home page</Link>
        <button onClick={onLogout}><Icon name="logout" /> Log out</button>
      </div>
    </>
  );
  const lobby = <LobbyCard cleared={study.cells.length} />;

  return (
    <div className="sd" onClickCapture={onClickCapture}>
      <div className="sd-sky" aria-hidden="true" />
      <aside className="sd-side-bar">{brand}{menu}</aside>

      <header className="sd-top" ref={top}>
        <button className="sd-round sd-burger" aria-label="Open menu" onClick={() => drawer.current?.showModal()}><Icon name="menu" /></button>
        {brand}
        <button className="sd-round sd-only-wide" aria-label={day ? "Night mode" : "Day mode"} onClick={flipTheme}><Icon name={day ? "moon" : "sun"} /></button>
        <div className="sd-anchor">
          <button className="sd-round" aria-label={`Reminders, ${alerts.length}`} aria-expanded={alertsOpen} onClick={() => setAlertsOpen(!alertsOpen)}><Icon name="bell" /><i className="sd-dot" /></button>
          {alertsOpen && (
            <div className="sd-pop">
              {alerts.map((a) => <a key={a.title} href={a.href} onClick={() => setAlertsOpen(false)}><b>{a.title}</b><small>{a.text}</small></a>)}
            </div>
          )}
        </div>
        <a className="sd-avatar" href={`${PREFIX}profile`} aria-label="My profile">{face}</a>
      </header>

      <main className="sd-main" key={`${view}/${sub}`}>
        <div className="sd-hello">
          {view === "home" ? (
            <>
              <div><h1 className={name.length > 10 ? "is-long" : ""}>Welcome back, <span>{name}! <em aria-hidden="true">👋</em></span></h1><p>Keep learning, keep growing!</p></div>
              <button className="sd-mode" onClick={flipTheme} aria-label={day ? "Day mode is on. Change to night mode" : "Night mode is on. Change to day mode"}><i><Icon name={day ? "sun" : "moon"} /></i>{day ? "Day mode" : "Night mode"}</button>
            </>
          ) : (
            <div><h1>{VIEWS[view]}</h1></div>
          )}
        </div>
        {view === "home" && (
          <div className="sd-home">
            <Hero name={name} href={next.href} button={next.button} />
            <nav className="sd-tiles" aria-label="Sections">
              {TILES.map((t) => <a key={t.id} href={`${PREFIX}${t.id}`} className="sd-glass"><Pic name={t.pic} size={72} />{t.label}</a>)}
            </nav>
            <NextUp study={study} next={next} course={course} />
            <Performance study={study} course={course} />
            <Panel title="Upcoming workshops" pic="workshops" className="sd-events" action={<a href={`${PREFIX}workshops`} className="sd-link">View all <Icon name="arrow" /></a>}>
              <ul>{upcoming(workshops).slice(0, 3).map((e) => <EventRow key={e.id} e={e} contact={contact} name={name} />)}</ul>
            </Panel>
            <Running study={study} />
            {lobby}
          </div>
        )}
        {view === "catalog" && (
          <>
            <Running study={study} />
            <Panel title="All courses"><CourseCatalog study={study} onPractice={() => location.assign(`${PREFIX}practice`)} /></Panel>
            <Path study={study} />
          </>
        )}
        {view === "practice" && <PracticeRoom study={study} sub={sub} lobby={lobby} />}
        {view === "progress" && <Report study={study} course={course} chapters={chapters} />}
        {view === "tests" && <Tests study={study} course={course} chapters={chapters[course]} />}
        {view === "assignments" && <Assignments study={study} sub={sub} chapters={chaptersDone(study.lessons, "python")} />}
        {view === "projects" && <Projects study={study} sub={sub} />}
        {view === "certificates" && <Certificates study={study} />}
        {view === "workshops" && <Workshops events={workshops} contact={contact} name={name} />}
        {view === "community" && <Community study={study} contact={contact} name={name} course={course} />}
        {view === "profile" && (
          <Profile study={study} day={day} openTool={openTool}>
            <span className="sd-avatar is-big">{face}</span>
            <div><h2>{name}</h2>{email && <p>{email}</p>}</div>
            <button className="sd-ghost" onClick={onLogout}><Icon name="logout" /> Log out</button>
          </Profile>
        )}
      </main>

      <nav className="sd-tabs" aria-label="Main">
        {TABS.map((t) => <a key={t.id} href={`${PREFIX}${t.id}`} {...at(t.id)}><Icon name={t.icon} />{t.label}</a>)}
      </nav>

      <dialog ref={drawer} className="sd-drawer" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <header>{brand}<button className="sd-round" aria-label="Close menu" onClick={() => drawer.current?.close()}><Icon name="close" /></button></header>
          {menu}
        </div>
      </dialog>

      {tool && (
        <Sheet key={tool} title={TOOL_NAMES[tool]} onClose={() => setTool(null)}>
          {tool === "focus" ? (
            <Focus timer={timer} games={games} />
          ) : (
            <>
              <textarea defaultValue={study.notes} onChange={(e) => study.setNotes(e.target.value)} placeholder="Write anything you want to remember..." aria-label="Your notes" />
              <p className="st-hint">Saved on this device as you type.</p>
            </>
          )}
        </Sheet>
      )}

      {timer.state === "running" && tool !== "focus" && (
        <button className="sd-timer" onClick={() => openTool("focus")} aria-label={`Focus timer, ${timer.text} left`}><Icon name="clock" /> {timer.text}</button>
      )}
      <div className="sd-water" ref={pool} aria-hidden="true" />
    </div>
  );
}

/** The one thing to do next, and how close it is. */
function NextUp({ study, next, course }: { study: StudyApi; next: NextStep; course: CourseId }) {
  const now = next.steps.findIndex((x) => !x.done);
  return (
    <section className="sd-glass sd-panel sd-next" aria-labelledby="next-title">
      <header><h2>Your next step</h2><CoursePick study={study} course={course} /></header>
      <p className="sd-kicker">{next.kicker}</p>
      <h3 id="next-title">{next.title}</h3>
      <p>{next.nudge}</p>
      {next.steps.length > 0 && (
        <ol>
          {next.steps.map((s, i) => <li key={i} className={s.done ? "is-done" : i === now ? "is-now" : ""}><i>{s.done ? <Icon name="check" /> : i + 1}</i>{s.label}</li>)}
        </ol>
      )}
      <Link href={next.href} className="sd-primary sd-full"><Icon name="play" /> {next.button}</Link>
    </section>
  );
}

/** The open courses with their progress. */
function Running({ study }: { study: StudyApi }) {
  const { courseById } = useSite();
  return (
    <Panel title="Courses running" pic="courses" className="sd-running cc">
      <ul className="sd-rows">
        {COURSE_IDS.map((id) => {
          const c = courseById(id);
          const value = coursePercent(study.lessons, id);
          return (
            c && (
              <li key={id}>
                <Link href={courseHref("en", "", id)}>
                  <CourseMark course={c} />
                  <span><b>{c.name}</b><small>{chaptersDone(study.lessons, id)} of {chapterCount(id)} chapters</small><Bar value={value} label={`${LESSONS[id].name} progress`} /></span>
                  <strong>{value}%</strong>
                </Link>
              </li>
            )
          );
        })}
      </ul>
    </Panel>
  );
}

function Profile({ study, day, openTool, children }: { study: StudyApi; day: boolean; openTool: (t: Tool) => void; children: React.ReactNode }) {
  const [calm, setCalm] = usePref("calm");
  const { level, into } = levelOf(study.xp);
  return (
    <div className="sd-cols">
      <section className="sd-glass sd-panel sd-me">
        <header>{children}</header>
        <dl>
          <div><dd>{level}</dd><dt>Level</dt></div>
          <div><dd>{study.xp}</dd><dt>XP</dt></div>
          <div><dd>{streakOf(study.log)}</dd><dt>Day streak</dt></div>
        </dl>
        <Bar value={into} label="XP to the next level" />
        <p className="sd-hint">{XP.perLevel - into} XP to level {level + 1}</p>
      </section>
      <Panel title="Settings" className="sd-set">
        <ul>
          <li><button role="switch" aria-checked={!day} onClick={flipTheme}><Icon name="moon" /><span><b>Night mode</b><small>Deep black, easy on the eyes</small></span><i /></button></li>
          <li><button role="switch" aria-checked={calm} onClick={() => setCalm(!calm)}><Icon name="sparkle" /><span><b>Less movement</b><small>Stops the animations</small></span><i /></button></li>
          <li><button onClick={() => openTool("focus")}><Icon name="clock" /><span><b>Focus timer</b><small>Study without distractions</small></span><Icon name="right" /></button></li>
          <li><button onClick={() => openTool("notes")}><Icon name="book" /><span><b>Notes</b><small>Write what you want to remember</small></span><Icon name="right" /></button></li>
          <li><a href={`${PREFIX}certificates`}><Icon name="award" /><span><b>Certificates</b><small>See what you have earned</small></span><Icon name="right" /></a></li>
        </ul>
      </Panel>
      <Panel title="My tasks" className="sd-tasks"><Tasks study={study} /></Panel>
    </div>
  );
}

/** A short to-do list: type, press Add, tap to finish. */
function Tasks({ study }: { study: StudyApi }) {
  const [text, setText] = useState("");
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    study.addTask(text.trim());
    setText("");
  };
  return (
    <>
      <form onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What will you study today?" aria-label="New task" maxLength={120} enterKeyHint="done" />
        <button aria-label="Add task"><Icon name="plus" /></button>
      </form>
      <ul>
        {[...study.tasks].sort((a, b) => Number(a.done) - Number(b.done)).map((t) => (
          <li key={t.id} className={t.done ? "is-done" : ""}>
            <button role="checkbox" aria-checked={t.done} onClick={() => study.toggleTask(t.id)}><i>{t.done && <Icon name="check" />}</i><span>{t.text}</span></button>
            <button aria-label={`Delete ${t.text}`} onClick={() => study.removeTask(t.id)}><Icon name="trash" /></button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Focus({ timer, games }: { timer: FocusTimer; games: boolean }) {
  const { state, minutes, left } = timer;
  return (
    <div className="st-timer">
      <div className="st-clock">
        <svg viewBox="0 0 210 210" aria-hidden="true">
          <circle cx="105" cy="105" r="96" />
          <circle cx="105" cy="105" r="96" pathLength={100} strokeDasharray={`${(left / (minutes * 60)) * 100} 100`} />
        </svg>
        <b role="timer">{timer.text}</b>
      </div>
      {state === "done" ? (
        <>
          <p>{minutes} minutes done. +{minutes * XP.minute} XP. Time for a short break.</p>
          {games && <Link href="/play" className="st-primary">Play a quick game</Link>}
          <button className="st-second" onClick={timer.start}>Start again</button>
        </>
      ) : (
        <>
          <div className="st-presets" role="group" aria-label="Length">
            {[15, 25, 50].map((m) => (
              <button key={m} aria-pressed={minutes === m} onClick={() => timer.choose(m)}>{m} min</button>
            ))}
          </div>
          <button className="st-primary" onClick={state === "running" ? timer.pause : timer.start}>
            {state === "running" ? "Pause" : state === "paused" ? "Continue" : "Start focus"}
          </button>
          <p className="st-hint">You can close this window. The timer keeps running while this page stays open.</p>
        </>
      )}
    </div>
  );
}
