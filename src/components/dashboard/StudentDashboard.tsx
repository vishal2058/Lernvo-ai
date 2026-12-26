"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import CourseCatalog, { CourseMark, CourseSheet, SaveButton } from "@/components/courses/CourseCatalog";
import { setPref } from "@/components/home/prefs";
import { useSite } from "@/components/site/SiteData";
import Practice from "@/components/study/Practice";
import Sheet from "@/components/study/Sheet";
import { statusText, type Course } from "@/lib/courses";
import { AI_TOPICS, PYTHON_TOPICS, QUESTIONS, TOPICS, type Topic } from "@/lib/pythonQuiz";
import { chapterCount, COURSE_IDS, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { courseHref } from "@/lib/python-course/info";
import { adoptGuest, certOf, chaptersDone, coursePercent, dayKey, focusTotal, GOALS, levelOf, streakOf, todayOf, useStudy, weekOf, XP, type StudyApi } from "@/lib/study";
import { LOBBY, OLD_VIEWS, PATH, TOOL_NAMES, TRENDING, VIEWS, type Tool, type View } from "./data";
import { Icon, type IconName } from "./icons";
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
    const color = day ? "#eaf0ff" : "#0b1022";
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
    <div className="sd">
      <div className="sd-room" aria-hidden="true" />

      <aside className="sd-side-bar">
        <a href={`${PREFIX}home`} className="sd-brand" aria-label="Lernvo AI dashboard">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/front/logo-blue.webp" alt="" width={44} height={28} />
          <b>Lernvo AI</b>
        </a>
        <nav className="sd-menu" aria-label="Dashboard">{links}</nav>
        <div className="sd-menu" role="group" aria-label="Study tools">
          <h2>Study tools</h2>
          <button onClick={() => openTool("focus")}><Icon name="clock" /> Focus timer</button>
          <button onClick={() => openTool("notes")}><Icon name="book" /> Notes</button>
          {games && <button onClick={() => openTool("lobby")}><Icon name="terminal" /> {LOBBY.name}</button>}
          {games && <Link href="/play"><Icon name="gamepad" /> Games</Link>}
        </div>
        <Link href="/" className="sd-out"><Icon name="home" /> Home page</Link>
      </aside>

      <header className="sd-top" ref={top}>
        <div className="sd-title">
          <h1>{view === "home" ? `${greeting()}, ${name}` : VIEWS.find((v) => v.id === view)?.label}</h1>
          <p>{view === "home" ? new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" }) : `${next.kicker}, ${LESSONS[course].name}`}</p>
        </div>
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
        {view === "home" && <Home study={study} next={next} course={course} />}
        {view === "catalog" && (
          <>
                        <Path />
            <Panel title="All courses" action={<span className="sd-side">Python and AI Fundamentals are open now.</span>}>
              <CourseCatalog study={study} onPractice={() => practise()} />
            </Panel>
          </>
        )}
        {view === "practice" && (
          <>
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

      <nav className="sd-tabs" aria-label="Dashboard">
        {links.slice(0, 2)}
        <Link href={next.href} className="sd-go-tab" aria-label={next.button}><Icon name="play" /></Link>
        {links.slice(2)}
      </nav>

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

function Ring({ value, label, children }: { value: number; label: string; children: ReactNode }) {
  return (
    <div className="sd-ring" role="img" aria-label={`${label} ${value}%`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="43" />
        {value > 0 && <circle cx="50" cy="50" r="43" pathLength={100} strokeDasharray={`${value} 100`} />}
      </svg>
      {children}
    </div>
  );
}

/** The first screen: numbers on top, then what to do next, today, the week, courses, a question and tasks. */
function Home({ study, next, course }: { study: StudyApi; next: NextStep; course: CourseId }) {
  const { level, into } = levelOf(study.xp);
  const done = COURSE_IDS.reduce((n, id) => n + chaptersDone(study.lessons, id), 0);
  const all = COURSE_IDS.reduce((n, id) => n + chapterCount(id), 0);
  const solved = QUESTIONS.filter((q) => study.solved.includes(q.id)).length;
  const streak = streakOf(study.log);
  const active = weekOf(study.log).filter((d) => d.done).length;
  const tiles: { icon: IconName; tone: string; value: ReactNode; label: string; note: string; bar: number }[] = [
    { icon: "cap", tone: "blue", value: done, label: "Chapters done", note: `of ${all}`, bar: percent(done, all) },
    { icon: "quiz", tone: "orange", value: solved, label: "Questions solved", note: `of ${QUESTIONS.length}`, bar: percent(solved, QUESTIONS.length) },
    { icon: "star", tone: "violet", value: level, label: "Level", note: `${XP.perLevel - into} XP to go`, bar: into },
    { icon: "flame", tone: "green", value: streak, label: "Day streak", note: `${active} of 7 this week`, bar: percent(active, 7) },
  ];
  return (
    <div className="sd-grid">
      <section className="sd-next" aria-labelledby="next-title">
        <div className="sd-next-top">
          <div className="sd-pick" role="group" aria-label="Course">
            {COURSE_IDS.map((id) => (
              <button key={id} aria-pressed={id === course} onClick={() => study.openCourse(id)}>{LESSONS[id].name}</button>
            ))}
          </div>
          <span>{next.kicker}</span>
        </div>
        <div className="sd-next-body">
          <div>
            <h2 id="next-title">{next.title}</h2>
            <p>{next.nudge}</p>
          </div>
          <Ring value={next.percent} label={LESSONS[course].name}><b>{next.percent}%</b></Ring>
        </div>
        {next.steps.length > 0 && (
          <ol className="sd-do">
            {next.steps.map((s, i) => (
              <li key={i} className={s.done ? "is-done" : i === next.steps.findIndex((x) => !x.done) ? "is-now" : ""}>
                <i>{s.done ? <Icon name="check" /> : i + 1}</i> {s.label}
              </li>
            ))}
          </ol>
        )}
        <Link href={next.href} className="sd-primary"><Icon name="play" /> {next.button}</Link>
      </section>

      <dl className="sd-tiles">
        {tiles.map((t) => (
          <div key={t.label} className={`sd-glass sd-tile is-${t.tone}`}>
            <dt><i><Icon name={t.icon} /></i>{t.label}</dt>
            <dd><b>{t.value}</b> <small>{t.note}</small></dd>
            <Bar value={t.bar} label={t.label} />
          </div>
        ))}
      </dl>

      <Today study={study} />
      <Activity study={study} />
      <MyCourses study={study} />
      <Panel title="My tasks" className="sd-todo"><Tasks study={study} /></Panel>
      <Panel title="Question for you" className="sd-ask" action={<a href={`${PREFIX}practice`} className="sd-link">Choose a topic</a>}>
        <Practice study={study} />
      </Panel>
      {next.after.length > 0 && (
        <Panel title="Up next" className="sd-later" action={<Link href={courseHref("en", "", course)} className="sd-link">All {chapterCount(course)} chapters</Link>}>
          <ol className="sd-rows">
            {next.after.map((c) => (
              <li key={c.slug}>
                <Link href={courseHref("en", c.slug, course)}>
                  <i className="sd-num">{c.n}</i>
                  <span><b>{c.title}</b><small>{c.goal}</small></span>
                  <Icon name="right" />
                </Link>
              </li>
            ))}
          </ol>
        </Panel>
      )}
    </div>
  );
}

/** The last seven days as bars, one measure at a time, with the daily goal as a line. */
function Activity({ study }: { study: StudyApi }) {
  const [show, setShow] = useState<"q" | "focus">("q");
  const goal = GOALS[show];
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return { label: d.toLocaleDateString("en-IN", { weekday: "short" }), value: study.log[dayKey(d)]?.[show] ?? 0, today: i === 6 };
  });
  const most = Math.max(goal * 1.25, ...days.map((d) => d.value));
  const total = days.reduce((n, d) => n + d.value, 0);
  const unit = show === "q" ? "question" : "minute";
  return (
    <Panel
      title="Last 7 days"
      className={`sd-activity ${show === "q" ? "is-orange" : "is-violet"}`}
      action={
        <div className="sd-switch" role="group" aria-label="Show">
          <button aria-pressed={show === "q"} onClick={() => setShow("q")}>Questions</button>
          <button aria-pressed={show === "focus"} onClick={() => setShow("focus")}>Focus</button>
        </div>
      }
    >
      <p className="sd-total"><b>{total}</b> {show === "q" ? "questions answered right" : "minutes of focus"}</p>
      <div className="sd-chart">
        <span className="sd-goal-line" style={{ bottom: `${(goal / most) * 100}%` }}><small>Goal {goal}</small></span>
        <ul>
          {days.map((d, i) => (
            <li key={i} className={d.today ? "is-today" : ""} title={`${d.label}: ${plural(d.value, unit)}`}>
              <span style={{ height: `${(d.value / most) * 100}%` }}><b>{d.value || ""}</b></span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="sd-days">{days.map((d, i) => <li key={i} className={d.today ? "is-today" : ""}>{d.today ? "Today" : d.label}</li>)}</ul>
    </Panel>
  );
}

/** The open courses with their progress, then two the learner saved or that are trending. */
function MyCourses({ study }: { study: StudyApi }) {
  const { courseById } = useSite();
  const [open, setOpen] = useState<string | null>(null);
  const ids = [...new Set([...study.saved, ...TRENDING])].filter((id) => !isLessonCourse(id));
  const list = ids.map(courseById).filter((c): c is Course => !!c).slice(0, 2);
  const picked = open ? courseById(open) : undefined;
  return (
    <Panel title="My courses" className="sd-mine cc" action={<a href={`${PREFIX}catalog`} className="sd-link">See all</a>}>
      <ul className="sd-rows">
        {COURSE_IDS.map((id) => {
          const c = courseById(id);
          const value = coursePercent(study.lessons, id);
          return (
            c && (
              <li key={id}>
                <Link href={courseHref("en", "", id)}>
                  <CourseMark course={c} />
                  <span>
                    <b>{c.name}</b>
                    <small>{chaptersDone(study.lessons, id)} of {chapterCount(id)} chapters</small>
                    <Bar value={value} label={`${c.name} progress`} />
                  </span>
                  <strong>{value}%</strong>
                </Link>
              </li>
            )
          );
        })}
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => setOpen(c.id)}>
              <CourseMark course={c} />
              <span><b>{c.name}</b><small>{study.saved.includes(c.id) ? "Saved by you" : "Trending"}, {statusText(c).toLowerCase()}</small></span>
            </button>
            <SaveButton course={c} study={study} />
          </li>
        ))}
      </ul>
      {picked && <CourseSheet course={picked} study={study} onClose={() => setOpen(null)} />}
    </Panel>
  );
}

/** Today's three goals, each with its own ring. */
function Today({ study }: { study: StudyApi }) {
  const now = todayOf(study.log);
  const goals: { icon: IconName; tone: string; label: string; now: number; goal: number; left: (n: number) => string }[] = [
    { icon: "quiz", tone: "orange", label: "Questions", now: now.q, goal: GOALS.q, left: (n) => `${n} more ${n === 1 ? "question" : "questions"} to reach today's goal.` },
    { icon: "clock", tone: "violet", label: "Focus min", now: now.focus, goal: GOALS.focus, left: (n) => `${plural(n, "focus minute")} to go for today.` },
    { icon: "clipcheck", tone: "blue", label: "Tasks", now: now.tasks, goal: GOALS.tasks, left: () => "Finish one task to close the day." },
  ];
  const open = goals.find((g) => g.now < g.goal);
  return (
    <Panel title="Today's goals" className="sd-today" action={<span className="sd-side">{goals.filter((g) => g.now >= g.goal).length} of 3 done</span>}>
      <ul className="sd-goals">
        {goals.map((g) => (
          <li key={g.label} className={`is-${g.tone}`}>
            <Ring value={percent(g.now, g.goal)} label={g.label}><Icon name={g.now >= g.goal ? "check" : g.icon} /></Ring>
            <b>{g.now}<small>/{g.goal}</small></b>
            <span>{g.label}</span>
          </li>
        ))}
      </ul>
      <p className="sd-push">{open ? open.left(open.goal - open.now) : "All goals done. Great work today."}</p>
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
        <Activity study={study} />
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
