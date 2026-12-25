"use client";

import { useMemo, createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CourseCatalog, { CourseMark, CourseSheet, SaveButton } from "@/components/courses/CourseCatalog";
import { usePref } from "@/components/home/prefs";
import Practice from "@/components/study/Practice";
import Sheet from "@/components/study/Sheet";
import { statusText } from "@/lib/courses";
import { useSite } from "@/components/site/SiteData";
import { QUESTIONS, TOPICS, type Topic } from "@/lib/pythonQuiz";
import { CHAPTERS } from "@/lib/python-course/info";
import { GOALS, XP, adoptGuest, chaptersDone, lessonPercent, focusTotal, levelOf, streakOf, todayOf, useStudy, weekOf, type StudyApi } from "@/lib/study";
import { Icon } from "./icons";
import { BRAND, FIRST_COURSES, LOBBY, menus, PATH, PROJECT, TOOL_NAMES, type NavItem, type Tone, type Tool } from "./data";
import { useFocusTimer, type FocusTimer } from "./useFocusTimer";
import "./dashboard.css";

type Props = { uid: string; name: string; email?: string; photo?: string | null; admin?: boolean; onLogout: () => void };

const ART = "/dashboard/";

// On phones the home screen fits one page and each shortcut opens its own screen.
// The open screen is kept in the address (#view-tasks), so the phone's Back button works.
const VIEWS: Record<string, { title: string; cards: string[] }> = {
  catalog: { title: "Courses", cards: ["catalog"] },
  progress: { title: "Progress", cards: ["progress", "streak", "skills", "milestone"] },
  path: { title: "My path", cards: ["path", "projects", "milestone"] },
  tasks: { title: "Tasks", cards: ["tasks", "progress"] },
  certificates: { title: "Certificates", cards: ["certificates", "skills"] },
  community: { title: "Community", cards: ["community", "projects"] },
};
const PREFIX = "#view-";
const ViewContext = createContext("home");
const useShown = (id: string) => (VIEWS[useContext(ViewContext)]?.cards.includes(id) ? "is-shown" : "");

const onHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};
const readView = () => {
  const v = location.hash.startsWith(PREFIX) ? location.hash.slice(PREFIX.length) : "";
  return VIEWS[v] ? v : "home";
};

// Small decorative images, already sized for their slots.
function Art({ file, className, alt = "" }: { file: string; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ART + file} alt={alt} className={className} draggable={false} />;
}

function Brand() {
  return (
    <>
      <Art file="logo.webp" className="sd-logo" />
      <span>
        <b>{BRAND.name}</b>
        <small>{BRAND.tagline}</small>
      </span>
    </>
  );
}

const percent = (value: number, of: number) => Math.min(100, Math.round((value / of) * 100));

function Bar({ value, tone = "indigo", label }: { value: number; tone?: Tone | "indigo"; label: string }) {
  return (
    <span className={`sd-bar sd-${tone}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${value}%` }} />
    </span>
  );
}

function Card({ id, title, icon, action, className = "", children }: {
  id: string; title: string; icon?: ReactNode; action?: ReactNode; className?: string; children: ReactNode;
}) {
  return (
    <section id={id} className={`sd-card ${className} ${useShown(id)}`} aria-labelledby={`${id}-title`}>
      <header className="sd-card-head">
        {icon}
        <h2 id={`${id}-title`}>{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? "Good Evening" : h < 12 ? "Good Morning" : h < 17 ? "Good Afternoon" : "Good Evening";
};

/** The numbers every part of the dashboard shows. */
function summary(study: StudyApi) {
  const today = todayOf(study.log);
  const goals = [
    { label: "Questions", icon: "code", tone: "blue", now: today.q, goal: GOALS.q, unit: "" },
    { label: "Focus time", icon: "clock", tone: "green", now: today.focus, goal: GOALS.focus, unit: " min" },
    { label: "Tasks done", icon: "clipcheck", tone: "orange", now: today.tasks, goal: GOALS.tasks, unit: "" },
  ] as const;
  const { level, into } = levelOf(study.xp);
  return {
    goals,
    reached: goals.filter((g) => g.now >= g.goal).length,
    day: Math.round(goals.reduce((n, g) => n + percent(g.now, g.goal), 0) / goals.length),
    level,
    into,
    streak: streakOf(study.log),
    openTasks: study.tasks.filter((t) => !t.done).length,
    solved: percent(study.solved.length, QUESTIONS.length),
    stats: [
      { value: study.saved.length, label: ["Courses", "Saved"], short: "Saved", icon: "cap", tone: "blue" },
      { value: study.solved.length, label: ["Questions", "Solved"], short: "Solved", icon: "code", tone: "purple" },
      { value: focusTotal(study.log), label: ["Focus", "Minutes"], short: "Focus min", icon: "clock", tone: "green" },
      { value: streakOf(study.log), label: ["Day", "Streak"], short: "Day streak", icon: "flame", tone: "orange" },
    ] as const,
  };
}
type Summary = ReturnType<typeof summary>;

export default function StudentDashboard({ uid, name, email, photo, admin, onLogout }: Props) {
  const { COURSES, courseById, isOpen } = useSite();
  const { GAMES, NAV, TOOLS } = useMemo(() => menus(isOpen), [isOpen]);
  const study = useStudy(uid);
  const router = useRouter();
  const sum = summary(study);
  const chapters = chaptersDone(study.lessons);
  const coursePct = Math.round(Object.values(study.lessons).reduce((n, l) => n + lessonPercent(l), 0) / CHAPTERS);
  const [dark, setDark] = usePref("dark");
  const [active, setActive] = useState("Dashboard");
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menu, setMenu] = useState<"alerts" | "profile" | "search" | null>(null);
  const [query, setQuery] = useState("");
  const [finding, setFinding] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const [topic, setTopic] = useState<Topic>();
  const [course, setCourse] = useState<string | null>(null);
  const view = useSyncExternalStore(onHash, readView, () => "home");
  const top = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const timer = useFocusTimer((minutes) => {
    study.addFocus(minutes);
    setTool("focus");
  });

  // Keep what was saved or solved on the home page before logging in.
  useEffect(() => adoptGuest(uid), [uid]);

  // Close popovers on outside click, and everything on Escape.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!top.current?.contains(e.target as Node)) setMenu(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenu(null);
      setDrawer(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!drawer) return;
    const opener = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    return () => {
      document.body.style.overflow = "";
      opener?.focus({ preventScroll: true });
    };
  }, [drawer]);

  // Each phone screen starts from the top. On a computer everything is on one page, so go to that card.
  useEffect(() => {
    const card = view !== "home" && matchMedia("(min-width: 700px)").matches ? document.getElementById(view) : null;
    if (card) card.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }, [view]);

  // Match the phone's status bar and the area behind the page.
  useEffect(() => {
    const color = dark ? "#000000" : "#f8faff";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    document.body.style.background = color;
    return () => {
      document.body.style.background = "";
    };
  }, [dark]);

  const closeMenus = () => {
    setMenu(null);
    setDrawer(false);
    setFinding(false);
  };
  const openTool = (t: Tool, about?: Topic) => {
    closeMenus();
    setCourse(null);
    setTopic(about);
    setTool(t);
  };
  const go = (target: string) => {
    closeMenus();
    if (matchMedia("(max-width: 699.98px)").matches) {
      const next = target === "top" ? "" : PREFIX + target;
      if (location.hash !== next) location.assign(next || "#");
      window.scrollTo(0, 0);
      return;
    }
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    // Wait a frame so the closed drawer has released the page scroll.
    requestAnimationFrame(() => {
      if (target === "top") {
        window.scrollTo({ top: 0, behavior });
        return;
      }
      const el = document.getElementById(target);
      if (!el) return;
      el.scrollIntoView({ behavior, block: target === "catalog" ? "start" : "center" });
      el.classList.remove("sd-flash");
      void el.offsetWidth;
      el.classList.add("sd-flash");
    });
  };
  const open = (p: { target?: string; tool?: Tool }) => {
    if (p.tool) openTool(p.tool);
    else if (p.target) go(p.target);
  };
  const openNav = (item: NavItem) => {
    if (item.href) return router.push(item.href);
    if (item.children) return setExpanded((v) => (v === item.label ? null : item.label));
    if (item.target) setActive(item.label);
    open(item);
  };

  const q = query.trim().toLowerCase();
  const results = q
    ? [
        ...COURSES.filter((c) => `${c.name} ${c.group}`.toLowerCase().includes(q)).map((c) => ({
          label: c.name,
          kind: `Course · ${statusText(c)}`,
          run: () => {
            closeMenus();
            setCourse(c.id);
          },
        })),
        ...NAV.filter((n) => !n.children && n.label.toLowerCase().includes(q)).map((n) => ({ label: n.label, kind: "Open", run: () => open(n) })),
      ].slice(0, 7)
    : [];

  const alerts = [
    ...(sum.goals[0].now < GOALS.q
      ? [{ title: "Solve today's Python questions", text: `${sum.goals[0].now} of ${GOALS.q} done today`, run: () => openTool("practice") }]
      : []),
    ...(sum.openTasks ? [{ title: `${sum.openTasks} ${sum.openTasks === 1 ? "task" : "tasks"} to finish`, text: "Open your list", run: () => go("tasks") }] : []),
  ];

  const face = photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span>{name.charAt(0).toUpperCase()}</span>
  );
  const themeRow = (
    <button onClick={() => setDark(!dark)} className="sd-row-btn">
      <Icon name={dark ? "sun" : "moon"} /> {dark ? "White mode" : "Dark mode"}
    </button>
  );
  const picked = course ? courseById(course) : undefined;

  return (
    <ViewContext value={view}>
      <div className="sd" data-view={view}>
        <header className="sd-top" ref={top}>
          <button className="sd-square sd-burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
            <Icon name="menu" />
          </button>
          <Link href="/" className="sd-brand" aria-label={`${BRAND.name} home`}>
            <Brand />
          </Link>

          <form
            className={`sd-search ${finding ? "is-open" : ""}`}
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              results[0]?.run();
            }}
          >
            <Icon name="search" />
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder={`Search ${COURSES.length} courses and tools...`}
              aria-label="Search courses and tools"
              onFocus={() => setMenu("search")}
              onChange={(e) => {
                setQuery(e.target.value);
                setMenu("search");
              }}
            />
            {menu === "search" && q && (
              <div className="sd-pop">
                {results.map((r) => (
                  <button type="button" key={r.kind + r.label} onClick={r.run}>
                    <b>{r.label}</b>
                    <small>{r.kind}</small>
                  </button>
                ))}
                {!results.length && <p>Nothing matches “{query.trim()}”.</p>}
              </div>
            )}
          </form>

          <div className="sd-actions">
            <button className="sd-ai" hidden={!GAMES} onClick={() => openTool("lobby")}>
              <Icon name="terminal" /> <span>{LOBBY.name}</span>
            </button>
            <button
              className="sd-square sd-find"
              aria-label="Search"
              aria-expanded={finding}
              onClick={() => {
                setFinding(!finding);
                if (!finding) requestAnimationFrame(() => searchRef.current?.focus());
              }}
            >
              <Icon name={finding ? "close" : "search"} />
            </button>
            <button className="sd-square sd-theme" aria-label={dark ? "Switch to white mode" : "Switch to dark mode"} onClick={() => setDark(!dark)}>
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <div className="sd-anchor">
              <button
                className="sd-square"
                aria-label={alerts.length ? `Reminders, ${alerts.length}` : "Reminders"}
                aria-expanded={menu === "alerts"}
                onClick={() => setMenu(menu === "alerts" ? null : "alerts")}
              >
                <Icon name="bell" />
                {alerts.length > 0 && <i className="sd-dot" />}
              </button>
              {menu === "alerts" && (
                <div className="sd-pop sd-pop-right">
                  {alerts.map((a) => (
                    <button key={a.title} onClick={a.run}>
                      <b>{a.title}</b>
                      <small>{a.text}</small>
                    </button>
                  ))}
                  {!alerts.length && <p>All done for today. Well played.</p>}
                </div>
              )}
            </div>
            <div className="sd-anchor">
              <button className="sd-profile" aria-label="Account menu" aria-expanded={menu === "profile"} onClick={() => setMenu(menu === "profile" ? null : "profile")}>
                <span className="sd-avatar">{face}</span>
                <Icon name="down" />
              </button>
              {menu === "profile" && (
                <div className="sd-pop sd-pop-right">
                  <p>
                    <b>{name}</b>
                    {email && <small>{email}</small>}
                  </p>
                  {themeRow}
                  {admin && (
                    <button onClick={() => router.push("/admin")} className="sd-row-btn">
                      <Icon name="grid" /> Admin panel
                    </button>
                  )}
                  <button onClick={onLogout} className="sd-row-btn">
                    <Icon name="logout" /> Log out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {drawer && <div className="sd-scrim" onClick={() => setDrawer(false)} />}

        <div className="sd-body">
          <aside ref={drawerRef} className={`sd-side ${drawer ? "is-open" : ""}`} aria-label="Dashboard menu">
            <div className="sd-side-head">
              <span className="sd-brand"><Brand /></span>
              <button className="sd-square" aria-label="Close menu" onClick={() => setDrawer(false)}>
                <Icon name="close" />
              </button>
            </div>
            <nav>
              {NAV.map((item) => (
                <div key={item.label}>
                  <button
                    className={`sd-nav ${active === item.label ? "is-on" : ""}`}
                    aria-current={active === item.label ? "page" : undefined}
                    aria-expanded={item.children ? expanded === item.label : undefined}
                    onClick={() => openNav(item)}
                  >
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                    {item.children && <Icon name="right" className="sd-chev" />}
                  </button>
                  {item.children && expanded === item.label && (
                    <div className="sd-sub">
                      {item.children.map((c) => (
                        <Link key={c.label} href={c.href}>{c.label}</Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div className="sd-side-theme">{themeRow}</div>
            </nav>
            <div className="sd-pro">
              <Art file="rocket.webp" />
              <h2>Python course</h2>
              <p>21 short chapters in Hindi and English, with a certificate.</p>
              <button onClick={() => router.push("/courses/python")}>
                {chapters ? "Continue" : "Start now"} <Icon name="arrow" />
              </button>
            </div>
          </aside>

          <main className="sd-main" key={view}>
            {view !== "home" && (
              <div className="sd-back">
                <button onClick={() => go("top")}>
                  <Icon name="right" /> Home
                </button>
                <h1>{VIEWS[view].title}</h1>
              </div>
            )}
            <PhoneHome name={name} sum={sum} timer={timer} onOpen={open} />

            <div className="sd-row sd-r1">
              <section className="sd-hero" aria-label="Welcome">
                <div className="sd-hero-bg" aria-hidden="true" />
                <div className="sd-hero-copy">
                  <h1>
                    {greeting()}, {name} <Art file="wave.webp" className="sd-wave" />
                  </h1>
                  <p>Keep learning, building and launching!</p>
                  <div className="sd-level">
                    <strong><Icon name="star" /> Learner</strong>
                    <em>Level {sum.level}</em>
                    <Bar value={sum.into} label="XP to the next level" />
                    <small>{sum.into} / {XP.perLevel} XP</small>
                  </div>
                </div>
                <Art file="student.webp" className="sd-hero-person" />
              </section>
              {sum.stats.map((s) => (
                <div key={s.short} className={`sd-stat sd-${s.tone}`}>
                  <span className="sd-tile"><Icon name={s.icon} /></span>
                  <b>{s.value}</b>
                  <span>{s.label[0]}<br />{s.label[1]}</span>
                </div>
              ))}
            </div>

            <div className="sd-row sd-r2">
              <Card id="continue" title="Start Here" icon={<Icon name="play" className="sd-hi" />}>
                <div className="sd-continue">
                  <span className="sd-py"><Art file="python.svg" alt="Python" /></span>
                  <div>
                    <h3>Python</h3>
                    <p>{chapters ? `${chapters} of ${CHAPTERS} chapters done` : "21 short chapters with a certificate"}</p>
                    <div className="sd-continue-foot">
                      <div>
                        <small><b>{coursePct}%</b> of the course</small>
                        <Bar value={coursePct} label="Python course progress" />
                      </div>
                      <Link className="sd-primary" href="/courses/python">
                        <Icon name="play" /> {chapters ? "Continue" : "Start"}
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>

              <Card id="progress" title="Today's Goals" icon={<Icon name="target" className="sd-hi" />}>
                <div className="sd-progress">
                  <div className="sd-ring" role="img" aria-label={`Today's goals ${sum.day}% complete`}>
                    <svg viewBox="0 0 104 104" aria-hidden="true">
                      <defs>
                        <linearGradient id="sd-ring-g" x1="0" y1="1" x2="1" y2="0">
                          <stop offset="0" stopColor="#0a5cff" />
                          <stop offset="1" stopColor="#00c2ff" />
                        </linearGradient>
                      </defs>
                      <circle cx="52" cy="52" r="45" />
                      {sum.day > 0 && <circle cx="52" cy="52" r="45" pathLength={100} strokeDasharray={`${sum.day} 100`} stroke="url(#sd-ring-g)" />}
                    </svg>
                    <b>{sum.day}%</b>
                  </div>
                  <div className="sd-overall">
                    <h3>{sum.reached === 3 ? "All goals done" : `${sum.reached} of 3 goals`}</h3>
                    <p>{sum.reached === 3 ? "Great work today." : "Small steps every day."}</p>
                  </div>
                  <ul className="sd-meters">
                    {sum.goals.map((g) => (
                      <li key={g.label} className={`sd-${g.tone}`}>
                        <Icon name={g.icon} />
                        <span>{g.label}</span>
                        <Bar value={percent(g.now, g.goal)} tone={g.tone} label={g.label} />
                        <b>{g.now}/{g.goal}{g.unit}</b>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              <Card id="streak" title="Learning Streak" className="sd-streak" icon={<Icon name="flame" className="sd-hi" />}>
                <Art file="flame.webp" className="sd-flame" />
                <strong>{sum.streak} {sum.streak === 1 ? "Day" : "Days"}</strong>
                <p>{sum.streak ? "Study a little today to keep it going." : "Solve one question to start."}</p>
                <ol>
                  {weekOf(study.log).map((d) => (
                    <li key={d.label} className={`${d.done ? "is-done" : ""} ${d.today ? "is-today" : ""}`}>
                      <i>{d.done && <Icon name="check" />}</i>
                      {d.label}
                    </li>
                  ))}
                </ol>
              </Card>
            </div>

            <div className="sd-row sd-r3">
              <Card
                id="courses"
                title="Start with a Language"
                className="sd-tight"
                icon={<Icon name="sparkle" className="sd-hi" />}
                action={
                  <button className="sd-link" onClick={() => go("catalog")}>
                    All {COURSES.length} courses <Icon name="arrow" />
                  </button>
                }
              >
                <div className="sd-recs cc">
                  {FIRST_COURSES.map(({ id, tone }) => {
                    const c = courseById(id);
                    if (!c) return null;
                    return (
                      <article key={id} className={`sd-rec sd-${tone}`}>
                        <button className="sd-rec-open" onClick={() => setCourse(id)}>
                          <CourseMark course={c} />
                          <b>{c.name}</b>
                          <small>{c.level}</small>
                          <span className={`cc-status ${c.status === "open" ? "is-first" : ""}`}>{statusText(c)}</span>
                        </button>
                        <SaveButton course={c} study={study} />
                      </article>
                    );
                  })}
                </div>
              </Card>

              <Card id="path" title="Your Learning Path" icon={<Icon name="pin" className="sd-hi" />}>
                <h3 className="sd-path-name">
                  {PATH.name} <span className="sd-tag sd-green">Start with Python</span>
                </h3>
                <ol className="sd-steps">
                  {PATH.steps.map((s, i) => (
                    <li key={s} className={i ? "is-todo" : "is-current"} aria-current={i ? undefined : "step"}>
                      <i>{i + 1}</i>
                      <span>{s}</span>
                    </li>
                  ))}
                </ol>
              </Card>

              <Card id="tasks" title="My Tasks" className="sd-tasks" action={<span className="sd-count">{sum.openTasks ? `${sum.openTasks} to do` : ""}</span>}>
                <Tasks study={study} />
              </Card>
            </div>

            <Card id="catalog" title="All Courses" className="sd-catalog" icon={<Icon name="cap" className="sd-hi" />} action={<span className="sd-count">Python is open now</span>}>
              <CourseCatalog study={study} onPractice={() => openTool("practice")} />
            </Card>

            <div className="sd-row sd-r4">
              <Card id="skills" title="Python Skills" icon={<Icon name="bars" className="sd-hi" />}>
                <ul className="sd-meters sd-skills">
                  {TOPICS.map((t, i) => {
                    const all = QUESTIONS.filter((x) => x.topic === t);
                    const n = all.filter((x) => study.solved.includes(x.id)).length;
                    const tone = (["green", "blue", "purple", "orange"] as const)[i];
                    return (
                      <li key={t} className={`sd-${tone}`}>
                        <button onClick={() => openTool("practice", t)} aria-label={`Practise ${t}`}>
                          <span>{t}</span>
                          <Bar value={percent(n, all.length)} tone={tone} label={t} />
                          <b>{n}/{all.length}</b>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              <Card id="certificates" title="Certificates" icon={<Icon name="award" className="sd-hi" />}>
                <div className="sd-certs">
                  <div className="sd-paper">
                    <b><Art file="logo.webp" className="sd-logo" /> {BRAND.name}</b>
                    <span>Certificate of Completion</span>
                    <strong>{study.cert?.name ?? "Your name here"}</strong>
                    <i />
                    <Icon name="award" />
                  </div>
                  <div>
                    <p>{study.cert ? "Python course completed." : "Finish the Python course to earn your first one."}</p>
                    <Link href={study.cert ? "/courses/python/certificate" : "/courses/python"}>
                      <Icon name="award" /> {study.cert ? "Open it" : "See how"}
                    </Link>
                  </div>
                </div>
              </Card>

              <Card id="projects" title="First Project" icon={<Icon name="code" className="sd-hi" />}>
                <div className="sd-project">
                  <div className="sd-window" aria-hidden="true"><span /><span /><span /><span /><span /></div>
                  <div>
                    <h3>{PROJECT.title}</h3>
                    <p>{PROJECT.stack}</p>
                    <span className="sd-tag sd-purple">Coming soon</span>
                  </div>
                </div>
              </Card>

              <Card id="community" title="Community & Support" className="sd-community" icon={<Icon name="user" className="sd-hi" />}>
                <p>Discuss, ask doubts and build together.</p>
                <div>
                  <Art file="learners.webp" />
                  <span>Join the group</span>
                  <Link href="/#community" aria-label="Open the community"><Icon name="right" /></Link>
                </div>
              </Card>
            </div>

            <div className="sd-row sd-r5">
              <Milestone sum={sum} />
              <Card id="explore" title="Study Tools" icon={<Icon name="grid" className="sd-hi" />}>
                <div className="sd-explore">
                  {TOOLS.map((t) =>
                    t.href ? (
                      <Link key={t.label} href={t.href} className={`sd-${t.tone}`}><Icon name={t.icon} /> {t.label}</Link>
                    ) : (
                      <button key={t.label} className={`sd-${t.tone}`} onClick={() => open(t)}><Icon name={t.icon} /> {t.label}</button>
                    )
                  )}
                </div>
              </Card>
            </div>
          </main>
        </div>

        <nav className="sd-tabs" aria-label="Quick links">
          <button className={view === "home" ? "is-on" : ""} onClick={() => go("top")}><Icon name="home" /> Home</button>
          <button className={view === "catalog" ? "is-on" : ""} onClick={() => go("catalog")}><Icon name="cap" /> Courses</button>
          <button className="sd-tab-lobby" hidden={!GAMES} onClick={() => openTool("lobby")}><i><Icon name="terminal" /></i> Lobby</button>
          <button className={view === "tasks" ? "is-on" : ""} onClick={() => go("tasks")}><Icon name="clipcheck" /> Tasks</button>
          <button onClick={() => setDrawer(true)} aria-expanded={drawer}><Icon name="menu" /> Menu</button>
        </nav>

        {tool && (
          <Sheet key={tool} title={topic && tool === "practice" ? topic : TOOL_NAMES[tool]} onClose={() => setTool(null)}>
            {tool === "practice" && <Practice study={study} topic={topic} />}
            {tool === "focus" && <Focus timer={timer} />}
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
                <button className="st-second" onClick={() => openTool("practice")}>Warm up with practice questions</button>
              </div>
            )}
          </Sheet>
        )}
        {picked && (
          <CourseSheet
            course={picked}
            study={study}
            onClose={() => setCourse(null)}
            onPractice={() => openTool("practice")}
          />
        )}

        {timer.state === "running" && tool !== "focus" && (
          <button className="sd-timer-pill" onClick={() => openTool("focus")} aria-label={`Focus timer, ${timer.text} left`}>
            <Icon name="clock" /> {timer.text}
          </button>
        )}
      </div>
    </ViewContext>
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
      <form onSubmit={add} className="sd-add">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a task" aria-label="New task" maxLength={120} enterKeyHint="done" />
        <button aria-label="Add task"><Icon name="plus" /></button>
      </form>
      {study.tasks.length ? (
        <ul>
          {[...study.tasks].sort((a, b) => Number(a.done) - Number(b.done)).map((t) => (
            <li key={t.id} className={t.done ? "is-done" : ""}>
              <button role="checkbox" aria-checked={t.done} onClick={() => study.toggleTask(t.id)}>
                <i>{t.done && <Icon name="check" />}</i>
                <span>{t.text}</span>
              </button>
              <button className="sd-del" aria-label={`Delete ${t.text}`} onClick={() => study.removeTask(t.id)}><Icon name="trash" /></button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="sd-empty">Write what you want to study today.</p>
      )}
    </>
  );
}

function Milestone({ sum }: { sum: Summary }) {
  return (
    <section className={`sd-milestone ${useShown("milestone")}`} aria-labelledby="milestone-title">
      <Art file="trophy.webp" />
      <div>
        <h2 id="milestone-title">Next: Level {sum.level + 1}</h2>
        <p>{XP.perLevel - sum.into} XP to go. A right answer gives {XP.question} XP, a focus minute gives {XP.minute}.</p>
      </div>
      <Bar value={sum.into} label="XP to the next level" />
      <b>{sum.into}%</b>
    </section>
  );
}

function Focus({ timer }: { timer: FocusTimer }) {
  const { GAMES } = menus(useSite().isOpen);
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
          {GAMES && <Link href="/play" className="st-primary">Play a quick game</Link>}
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

/** The one-page home screen shown on phones. */
function PhoneHome({ name, sum, timer, onOpen }: { name: string; sum: Summary; timer: FocusTimer; onOpen: (p: { target?: string; tool?: Tool }) => void }) {
  const { GAMES, TILES } = menus(useSite().isOpen);
  const goal = sum.goals[0];
  return (
    <div className="sd-phone">
      <section className="sd-ph-hero" aria-label="Welcome">
        <p>{greeting()}</p>
        <h1>{name}</h1>
        <div>
          <span>Level {sum.level} · {sum.into} / {XP.perLevel} XP</span>
          <Bar value={sum.into} label="XP to the next level" />
        </div>
        <Art file="student.webp" />
      </section>

      <ul className="sd-ph-stats" aria-label="Your numbers">
        {sum.stats.map((s) => (
          <li key={s.short} className={`sd-${s.tone}`}>
            <b>{s.value}</b>
            <span>{s.short}</span>
          </li>
        ))}
      </ul>

      <button className="sd-ph-course" onClick={() => onOpen({ tool: "practice" })}>
        <span className="sd-py"><Art file="python.svg" /></span>
        <span>
          <b>Today&apos;s Python practice</b>
          <Bar value={percent(goal.now, goal.goal)} label="Questions solved today" />
          <small>{goal.now >= goal.goal ? "Goal done. Keep going?" : `${goal.now} of ${goal.goal} questions`}</small>
        </span>
        <i><Icon name="play" /></i>
      </button>

      <button className="sd-ph-lobby" hidden={!GAMES} onClick={() => onOpen({ tool: "lobby" })}>
        <span className="sd-lobby-icon"><Icon name="terminal" /></span>
        <span>
          <b>{LOBBY.name}</b>
          <small>{LOBBY.line}</small>
        </span>
        <Icon name="right" />
      </button>

      <div className="sd-ph-tiles">
        {TILES.map((t) => {
          const inner = (
            <>
              <span className="sd-tile"><Icon name={t.icon} /></span>
              {t.tool === "focus" && timer.state === "running" ? timer.text : t.label}
            </>
          );
          return t.href ? (
            <Link key={t.label} href={t.href} className={`sd-${t.tone}`}>{inner}</Link>
          ) : (
            <button key={t.label} className={`sd-${t.tone}`} onClick={() => onOpen(t)}>{inner}</button>
          );
        })}
      </div>
    </div>
  );
}
