"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import CourseCatalog, { CourseMark, CourseSheet, SaveButton } from "@/components/courses/CourseCatalog";
import { serif } from "@/components/front/font";
import { setPref } from "@/components/home/prefs";
import { useSite } from "@/components/site/SiteData";
import Practice from "@/components/study/Practice";
import Sheet from "@/components/study/Sheet";
import { statusText, type Course } from "@/lib/courses";
import { AI_TOPICS, PYTHON_TOPICS, QUESTIONS, TOPICS, type Topic } from "@/lib/pythonQuiz";
import { chapterCount, COURSE_IDS, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { courseHref, posterOf } from "@/lib/python-course/info";
import { adoptGuest, certOf, chaptersDone, coursePercent, focusTotal, GOALS, levelOf, streakOf, todayOf, useStudy, weekOf, XP, type StudyApi } from "@/lib/study";
import { LOBBY, OLD_VIEWS, PATH, TOOL_NAMES, TRENDING, VIEWS, type Tool, type View } from "./data";
import { Icon } from "./icons";
import { nextStep, type ChapterInfo, type NextStep } from "./nextStep";
import { useFocusTimer, type FocusTimer } from "./useFocusTimer";
import "./dashboard.css";

type Props = { uid: string; name: string; email?: string; photo?: string | null; admin?: boolean; chapters: Record<CourseId, ChapterInfo[]>; onLogout: () => void };

const PREFIX = "#view-";
const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};
const readView = (): View => {
  const v = location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : "";
  return VIEWS.find((x) => x.id === v)?.id ?? OLD_VIEWS[v] ?? "home";
};

// Night or day, the same choice as on the front page.
const onTheme = (cb: () => void) => {
  window.addEventListener("lernvo-prefs", cb);
  return () => window.removeEventListener("lernvo-prefs", cb);
};
const isDay = () => document.documentElement.dataset.front === "day";
const flipTheme = () => {
  const day = !isDay();
  if (day) document.documentElement.dataset.front = "day";
  else delete document.documentElement.dataset.front;
  setPref("dark", !day);
};

const percent = (value: number, of: number) => (of ? Math.min(100, Math.round((value / of) * 100)) : 0);
const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
};
const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;

function Bar({ value, label }: { value: number; label: string }) {
  return (
    <span className="sd-bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${value}%` }} />
    </span>
  );
}

function Panel({ title, action, className = "", children }: { title: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`sd-glass sd-panel ${className}`}>
      <header>
        <h2>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export default function StudentDashboard({ uid, name, email, photo, admin, chapters, onLogout }: Props) {
  const { isOpen } = useSite();
  const games = isOpen("/play");
  const study = useStudy(uid);
  const view = useSyncExternalStore(onHash, readView, () => "home" as View);
  const day = useSyncExternalStore(onTheme, isDay, () => false);
  const [menu, setMenu] = useState<"alerts" | "profile" | null>(null);
  const [tool, setTool] = useState<Tool | null>(null);
  const [topic, setTopic] = useState<Topic>();
  const top = useRef<HTMLElement>(null);
  const course = isLessonCourse(study.course) ? study.course : "python";
  const next = nextStep(study, course, chapters[course]);

  const timer = useFocusTimer((minutes) => {
    study.addFocus(minutes);
    setTool("focus");
  });

  // Keep what was saved or solved before logging in.
  useEffect(() => adoptGuest(uid), [uid]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!top.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  // Match the phone's status bar and the area behind the page.
  useEffect(() => {
    const color = day ? "#dfe9ff" : "#0c1523";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    document.body.style.background = color;
    return () => {
      document.body.style.background = "";
    };
  }, [day]);

  const openTool = (t: Tool) => {
    setMenu(null);
    setTool(t);
  };
  const practise = (t?: Topic) => {
    setTool(null);
    setTopic(t);
    location.assign(`${PREFIX}practice`);
  };

  const today = todayOf(study.log);
  const openTasks = study.tasks.filter((t) => !t.done).length;
  const alerts = [
    { title: next.title, text: next.nudge, href: next.href },
    ...(today.q < GOALS.q ? [{ title: "Today's questions", text: `${today.q} of ${GOALS.q} done`, href: `${PREFIX}practice` }] : []),
    ...(openTasks ? [{ title: `${plural(openTasks, "task")} to finish`, text: "Open your list", href: `${PREFIX}progress` }] : []),
  ];

  const links = VIEWS.map((v) => (
    <a key={v.id} href={`${PREFIX}${v.id}`} className={view === v.id ? "is-on" : ""} aria-current={view === v.id ? "page" : undefined}>
      <Icon name={v.icon} /> {v.label}
    </a>
  ));

  return (
    <div className={`sd ${serif.variable}`}>
      <div className="sd-room" aria-hidden="true" />

      <header className="sd-top" ref={top}>
        <a href={`${PREFIX}home`} className="sd-brand" aria-label="Lernvo AI dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={day ? "/front/logo-blue.webp" : "/front/logo-amber.webp"} alt="" width={44} height={28} />
          <b>Lernvo AI</b>
        </a>
        <nav className="sd-nav" aria-label="Dashboard">{links}</nav>
        <div className="sd-acts">
          <Link href="/" className="sd-homepage"><Icon name="home" /> <span>Home page</span></Link>
          <button className="sd-round sd-wide" aria-label={day ? "Dark colours" : "Light colours"} onClick={flipTheme}>
            <Icon name={day ? "moon" : "sun"} />
          </button>
          <div className="sd-anchor">
            <button className="sd-round" aria-label={`Reminders, ${alerts.length}`} aria-expanded={menu === "alerts"} onClick={() => setMenu(menu === "alerts" ? null : "alerts")}>
              <Icon name="bell" />
              <i className="sd-dot" />
            </button>
            {menu === "alerts" && (
              <div className="sd-pop">
                {alerts.map((a) => (
                  <a key={a.title} href={a.href} onClick={() => setMenu(null)}>
                    <b>{a.title}</b>
                    <small>{a.text}</small>
                  </a>
                ))}
              </div>
            )}
          </div>
          <div className="sd-anchor">
            <button className="sd-avatar" aria-label="Account menu" aria-expanded={menu === "profile"} onClick={() => setMenu(menu === "profile" ? null : "profile")}>
              {photo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photo} alt="" referrerPolicy="no-referrer" />
              ) : (
                name.charAt(0).toUpperCase()
              )}
            </button>
            {menu === "profile" && (
              <div className="sd-pop">
                <p>
                  <b>{name}</b>
                  {email && <small>{email}</small>}
                </p>
                <button onClick={flipTheme}><Icon name={day ? "moon" : "sun"} /> {day ? "Dark colours" : "Light colours"}</button>
                <button onClick={() => openTool("notes")}><Icon name="book" /> Notes</button>
                <button onClick={() => openTool("focus")}><Icon name="clock" /> Focus timer</button>
                {admin && <Link href="/admin"><Icon name="gear" /> Admin panel</Link>}
                <button onClick={onLogout}><Icon name="logout" /> Log out</button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="sd-main" key={view}>
        {view === "home" && <Home name={name} study={study} next={next} course={course} />}
        {view === "catalog" && (
          <>
            <h1 className="sd-h1">Courses</h1>
            <Path />
            <Panel title="All courses" action={<span className="sd-side">Python and AI Fundamentals are open now.</span>}>
              <CourseCatalog study={study} onPractice={() => practise()} />
            </Panel>
          </>
        )}
        {view === "practice" && (
          <>
            <h1 className="sd-h1">Practice</h1>
            <div className="sd-two">
              <Panel title={topic ?? "Mixed questions"}>
                <div className="sd-chips" role="group" aria-label="Topic">
                  <button aria-pressed={!topic} onClick={() => setTopic(undefined)}>Mixed</button>
                  {[...AI_TOPICS, ...PYTHON_TOPICS].map((t) => (
                    <button key={t} aria-pressed={topic === t} onClick={() => setTopic(t)}>{PYTHON_TOPICS.includes(t) ? `Python ${t.toLowerCase()}` : t}</button>
                  ))}
                </div>
                <Practice key={topic ?? "all"} study={study} topic={topic} />
              </Panel>
              <div className="sd-stack">
                {games && (
                  <button className="sd-glass sd-tool" onClick={() => openTool("lobby")}>
                    <Icon name="terminal" />
                    <span><b>{LOBBY.name}</b><small>{LOBBY.line}</small></span>
                  </button>
                )}
                <button className="sd-glass sd-tool" onClick={() => openTool("focus")}>
                  <Icon name="clock" />
                  <span><b>Focus timer</b><small>{timer.state === "running" ? `${timer.text} left` : "Study without distractions"}</small></span>
                </button>
                <button className="sd-glass sd-tool" onClick={() => openTool("notes")}>
                  <Icon name="book" />
                  <span><b>Notes</b><small>Write what you want to remember</small></span>
                </button>
                {games && (
                  <Link className="sd-glass sd-tool" href="/play">
                    <Icon name="gamepad" />
                    <span><b>Games</b><small>Take a short break</small></span>
                  </Link>
                )}
              </div>
            </div>
          </>
        )}
        {view === "progress" && <Progress study={study} next={next} course={course} onPractise={practise} />}
      </main>

      <nav className="sd-tabs" aria-label="Dashboard">{links}</nav>

      {tool && (
        <Sheet key={tool} title={TOOL_NAMES[tool]} onClose={() => setTool(null)}>
          {tool === "focus" && <Focus timer={timer} games={games} />}
          {tool === "notes" && (
            <>
              <textarea defaultValue={study.notes} onChange={(e) => study.setNotes(e.target.value)} placeholder="Write anything you want to remember..." aria-label="Your notes" />
              <p className="st-hint">Saved on this device as you type.</p>
            </>
          )}
          {tool === "lobby" && (
            <div className="sd-lobby">
              <p>{LOBBY.line}.</p>
              <ol>
                {LOBBY.steps.map(([title, text]) => (
                  <li key={title}>
                    <b>{title}</b>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
              <Link href="/play/hackers" className="st-primary">Enter the lobby</Link>
            </div>
          )}
        </Sheet>
      )}

      {timer.state === "running" && tool !== "focus" && (
        <button className="sd-timer" onClick={() => openTool("focus")} aria-label={`Focus timer, ${timer.text} left`}>
          <Icon name="clock" /> {timer.text}
        </button>
      )}
    </div>
  );
}

function Home({ name, study, next, course }: { name: string; study: StudyApi; next: NextStep; course: CourseId }) {
  return (
    <>
      <section className="sd-glass sd-next" aria-labelledby="next-title">
        <div className="sd-next-copy">
          <div className="sd-pick" role="group" aria-label="Course">
            {COURSE_IDS.map((id) => (
              <button key={id} aria-pressed={id === course} onClick={() => study.openCourse(id)}>{LESSONS[id].name}</button>
            ))}
          </div>
          <p className="sd-hello">{greeting()}, {name}. Your next step:</p>
          <h1 id="next-title">{next.title}</h1>
          <p className="sd-goal">{next.goal}</p>
          {next.steps.length > 0 && (
            <ol className="sd-do">
              {next.steps.map((s, i) => (
                <li key={i} className={s.done ? "is-done" : i === next.steps.findIndex((x) => !x.done) ? "is-now" : ""}>
                  <i>{s.done ? <Icon name="check" /> : i + 1}</i> {s.label}
                </li>
              ))}
            </ol>
          )}
          <div className="sd-go">
            <Link href={next.href} className="sd-primary"><Icon name="play" /> {next.button}</Link>
            <p>{next.nudge}</p>
          </div>
        </div>
        <Link href={next.href} className="sd-poster" tabIndex={-1} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={next.poster} alt="" width={1280} height={720} />
          <span><Icon name="play" /></span>
        </Link>
        <div className="sd-track">
          <p><b>{LESSONS[course].name}</b> <span>{next.kicker}</span> <strong>{next.percent}%</strong></p>
          <div role="progressbar" aria-label={LESSONS[course].name} aria-valuenow={next.percent} aria-valuemin={0} aria-valuemax={100} style={{ gridTemplateColumns: `repeat(${next.all.length}, 1fr)` }}>
            {next.all.map((p, i) => <i key={i}><b style={{ width: `${p}%` }} /></i>)}
          </div>
        </div>
      </section>

      <div className="sd-two">
        <Panel title="Question for you" className="sd-ask" action={<a href={`${PREFIX}practice`} className="sd-link">Choose a topic</a>}>
          <Practice study={study} />
        </Panel>
        <Today study={study} />
      </div>

      {next.after.length > 0 && (
        <section>
          <div className="sd-head">
            <h2>Up next for you</h2>
            <Link href={courseHref("en", "", course)} className="sd-link">See all {chapterCount(course)} chapters</Link>
          </div>
          <ul className="sd-after">
            {next.after.map((c) => (
              <li key={c.slug}>
                <Link href={courseHref("en", c.slug, course)} className="sd-glass">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={posterOf(c.slug, "en", course)} alt="" width={1280} height={720} loading="lazy" />
                  <span><b>{c.title}</b><small>Chapter {c.n}. {c.goal}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <MyCourses study={study} />
    </>
  );
}

/** The open courses with their progress, then the courses the learner saved, then the trending ones. */
function MyCourses({ study }: { study: StudyApi }) {
  const { courseById } = useSite();
  const [open, setOpen] = useState<string | null>(null);
  const ids = [...new Set([...study.saved, ...TRENDING])].filter((id) => !isLessonCourse(id));
  const list = ids.map(courseById).filter((c): c is Course => !!c).slice(0, 4);
  const picked = open ? courseById(open) : undefined;
  return (
    <section>
      <div className="sd-head">
        <h2>Your courses</h2>
        <a href={`${PREFIX}catalog`} className="sd-link">See all courses</a>
      </div>
      <div className="sd-courses cc">
        {COURSE_IDS.map((id) => {
          const c = courseById(id);
          return (
            c && (
              <Link key={id} href={courseHref("en", "", id)} className="sd-glass sd-course is-running">
                <CourseMark course={c} />
                <b>{c.name}</b>
                <small>{chaptersDone(study.lessons, id)} of {chapterCount(id)} chapters done</small>
                <Bar value={coursePercent(study.lessons, id)} label={`${c.name} progress`} />
              </Link>
            )
          );
        })}
        {list.map((c) => (
          <article key={c.id} className="sd-glass">
            <button className="sd-course" onClick={() => setOpen(c.id)}>
              <CourseMark course={c} />
              <b>{c.name}</b>
              <small>{study.saved.includes(c.id) ? "Saved by you" : "Trending"}</small>
              <span className="cc-status">{statusText(c)}</span>
            </button>
            <SaveButton course={c} study={study} />
          </article>
        ))}
      </div>
      {picked && <CourseSheet course={picked} study={study} onClose={() => setOpen(null)} />}
    </section>
  );
}

/** Today's three goals and this week. */
function Today({ study }: { study: StudyApi }) {
  const now = todayOf(study.log);
  const goals = [
    { label: "Questions", now: now.q, goal: GOALS.q, left: (n: number) => `${n} more ${n === 1 ? "question" : "questions"} and today's question goal is done.` },
    { label: "Focus minutes", now: now.focus, goal: GOALS.focus, left: (n: number) => `${plural(n, "focus minute")} to go for today.` },
    { label: "Tasks", now: now.tasks, goal: GOALS.tasks, left: () => "Finish one task to close the day." },
  ];
  const day = Math.round(goals.reduce((n, g) => n + percent(g.now, g.goal), 0) / goals.length);
  const open = goals.find((g) => g.now < g.goal);
  const streak = streakOf(study.log);
  return (
    <Panel title="Today" className="sd-today" action={<span className="sd-streak"><Icon name="flame" /> {streak ? `${streak}-day streak` : "Start a streak"}</span>}>
      <div className="sd-day">
        <div className="sd-ring" role="img" aria-label={`Today's goals ${day}% complete`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" />
            {day > 0 && <circle cx="60" cy="60" r="52" pathLength={100} strokeDasharray={`${day} 100`} />}
          </svg>
          <b>{day}%</b>
        </div>
        <ul className="sd-meters">
          {goals.map((g) => (
            <li key={g.label}>
              <span>{g.label}</span>
              <b>{g.now} of {g.goal}</b>
              <Bar value={percent(g.now, g.goal)} label={g.label} />
            </li>
          ))}
        </ul>
      </div>
      <p className="sd-push">{open ? open.left(open.goal - open.now) : "All goals done. Great work today."}</p>
      <ol className="sd-week" aria-label="This week">
        {weekOf(study.log).map((d) => (
          <li key={d.label} className={`${d.done ? "is-done" : ""} ${d.today ? "is-today" : ""}`}>
            <i>{d.done && <Icon name="check" />}</i>
            {d.label}
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/** Where to go after Python, in order. */
function Path() {
  const { courseById } = useSite();
  const steps = PATH.map(courseById).filter((c): c is Course => !!c);
  return (
    <Panel title="Not sure where to start? Follow this order" className="sd-path">
      <ol>
        {steps.map((c, i) => (
          <li key={c.id} className={c.status === "open" ? "is-open" : ""}>
            <Link href={`/courses/${c.id}`}>
              <i>{i + 1}</i>
              <b>{c.name}</b>
              <small>{c.status === "open" ? "Start now" : statusText(c)}</small>
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

function Progress({ study, next, course, onPractise }: { study: StudyApi; next: NextStep; course: CourseId; onPractise: (t: Topic) => void }) {
  const { level, into } = levelOf(study.xp);
  const cert = certOf(study, course);
  const stats = [
    [COURSE_IDS.reduce((n, id) => n + chaptersDone(study.lessons, id), 0), "Chapters done"],
    [study.solved.length, "Questions solved"],
    [focusTotal(study.log), "Focus minutes"],
    [streakOf(study.log), "Day streak"],
  ] as const;
  return (
    <>
      <h1 className="sd-h1">Progress</h1>
      <section className="sd-glass sd-level">
        <div>
          <h2>Level {level}</h2>
          <p>{XP.perLevel - into} XP to level {level + 1}. A right answer gives {XP.question} XP, a chapter gives {XP.chapter}.</p>
          <Bar value={into} label="XP to the next level" />
        </div>
        <dl>
          {stats.map(([value, label]) => (
            <div key={label}><dd>{value}</dd><dt>{label}</dt></div>
          ))}
        </dl>
      </section>
      <div className="sd-two">
        <Today study={study} />
        <Panel title="My tasks"><Tasks study={study} /></Panel>
        <Panel title="Skills">
          <ul className="sd-meters sd-skills">
            {TOPICS.map((t) => {
              const all = QUESTIONS.filter((x) => x.topic === t);
              const n = all.filter((x) => study.solved.includes(x.id)).length;
              return (
                <li key={t}>
                  <button onClick={() => onPractise(t)} aria-label={`Practise ${t}`}>
                    <span>{PYTHON_TOPICS.includes(t) ? `Python ${t.toLowerCase()}` : t}</span>
                    <b>{n} of {all.length}</b>
                    <Bar value={percent(n, all.length)} label={t} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <Panel title="Certificate" className="sd-cert">
          <div className="sd-paper" aria-hidden="true">
            <b>Lernvo AI</b>
            <span>Certificate of Completion</span>
            <strong>{cert?.name ?? "Your name here"}</strong>
            <small>{LESSONS[course].name}</small>
          </div>
          <p>{cert ? `You finished the ${LESSONS[course].name} course.` : `Finish the ${LESSONS[course].name} course to earn it. You are at ${next.percent}%.`}</p>
          <Link href={next.href} className="sd-primary">{cert ? "Open my certificate" : next.button}</Link>
        </Panel>
      </div>
    </>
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
    <div className="sd-tasks">
      <form onSubmit={add}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What will you study today?" aria-label="New task" maxLength={120} enterKeyHint="done" />
        <button aria-label="Add task"><Icon name="plus" /></button>
      </form>
      <ul>
        {[...study.tasks].sort((a, b) => Number(a.done) - Number(b.done)).map((t) => (
          <li key={t.id} className={t.done ? "is-done" : ""}>
            <button role="checkbox" aria-checked={t.done} onClick={() => study.toggleTask(t.id)}>
              <i>{t.done && <Icon name="check" />}</i>
              <span>{t.text}</span>
            </button>
            <button aria-label={`Delete ${t.text}`} onClick={() => study.removeTask(t.id)}><Icon name="trash" /></button>
          </li>
        ))}
      </ul>
    </div>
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
