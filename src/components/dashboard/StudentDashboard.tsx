"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import Link from "next/link";
import { Icon, type IconName } from "./icons";
import {
  BRAND, CERTIFICATES, COMMUNITY, CURRENT, EXPLORE, IS_SAMPLE, LEVEL, LOBBY, MILESTONE, NAV, PATH, PROGRESS, PROJECT,
  RECOMMENDED, SEARCH, SKILLS, STATS, STREAK, TASKS, TILES, type NavItem, type Tone,
} from "./data";
import "./dashboard.css";

type Props = { name: string; email?: string; photo?: string | null; onLogout: () => void };

const ART = "/dashboard/";

// On phones the home screen fits one page and each shortcut opens its own screen.
// The open screen is kept in the address (#view-tasks), so the phone's Back button works.
const VIEWS: Record<string, { title: string; cards: string[] }> = {
  courses: { title: "Courses", cards: ["continue", "courses"] },
  progress: { title: "Progress", cards: ["progress", "milestone"] },
  path: { title: "My path", cards: ["path", "milestone"] },
  projects: { title: "Projects", cards: ["projects", "explore"] },
  tasks: { title: "Tasks", cards: ["tasks", "streak"] },
  skills: { title: "Skills", cards: ["skills", "path"] },
  certificates: { title: "Certificates", cards: ["certificates", "milestone"] },
  streak: { title: "Streak", cards: ["streak", "milestone"] },
  community: { title: "Community", cards: ["community", "explore"] },
};
const PREFIX = "#view-";
const viewOf = (target: string) => (target === "continue" ? "courses" : target);
const ViewContext = createContext("home");
const useShown = (id: string) => VIEWS[useContext(ViewContext)]?.cards.includes(id) ? "is-shown" : "";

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

const THEME_KEY = "lernvo-dashboard-theme";
const readLight = () => {
  try {
    return typeof window !== "undefined" && localStorage.getItem(THEME_KEY) === "light";
  } catch {
    return false;
  }
};

function Logo({ className }: { className?: string }) {
  return <Art file="logo.webp" className={`sd-logo ${className ?? ""}`} />;
}

// Small decorative images, already sized for their slots.
function Art({ file, className, alt = "" }: { file: string; className?: string; alt?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={ART + file} alt={alt} className={className} draggable={false} />;
}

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

export default function StudentDashboard({ name, email, photo, onLogout }: Props) {
  const [active, setActive] = useState("Dashboard");
  const [drawer, setDrawer] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [menu, setMenu] = useState<"alerts" | "profile" | "search" | null>(null);
  const [seen, setSeen] = useState(false);
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);
  const [lobby, setLobby] = useState(false);
  const [finding, setFinding] = useState(false);
  const [light, setLight] = useState(readLight);
  const view = useSyncExternalStore(onHash, readView, () => "home");
  const [toast, setToast] = useState({ text: "", on: false });
  const top = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const lobbyRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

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

  useEffect(() => {
    if (lobby) lobbyRef.current?.showModal();
    else lobbyRef.current?.close();
  }, [lobby]);

  // Each phone screen starts from the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  // Match the phone's status bar and the area behind the page.
  useEffect(() => {
    const color = light ? "#f9faff" : "#000000";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
    document.body.style.background = color;
    return () => {
      document.body.style.background = "";
    };
  }, [light]);

  useEffect(() => {
    if (!toast.on) return;
    const id = setTimeout(() => setToast((t) => ({ ...t, on: false })), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const flash = (text: string) => setToast({ text, on: true });
  const soon = (what: string) => () => flash(`${what} will open here soon`);

  const go = (target: string) => {
    setMenu(null);
    setDrawer(false);
    setFinding(false);
    if (target === "lobby") return setLobby(true);
    if (matchMedia("(max-width: 699.98px)").matches) {
      const next = target === "top" ? "" : PREFIX + viewOf(target);
      if (location.hash !== next) location.assign(next || "#");
      window.scrollTo(0, 0);
      return;
    }
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Wait a frame so the closed drawer has released the page scroll.
    requestAnimationFrame(() => {
      if (target === "top") return window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
      const el = document.getElementById(target);
      if (!el) return;
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      el.classList.remove("sd-flash");
      void el.offsetWidth;
      el.classList.add("sd-flash");
    });
  };

  const toggleTheme = () => {
    setLight(!light);
    try {
      localStorage.setItem(THEME_KEY, light ? "amoled" : "light");
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };

  const openNav = (item: NavItem) => {
    if (item.children) return setExpanded((v) => (v === item.label ? null : item.label));
    if (item.target !== "lobby") setActive(item.label);
    if (item.target) go(item.target);
  };

  const q = query.trim().toLowerCase();
  const results = q ? SEARCH.filter((s) => `${s.label} ${s.kind}`.toLowerCase().includes(q)).slice(0, 6) : [];

  const face = photo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span>{name.charAt(0).toUpperCase()}</span>
  );

  const viewAll = (what: string) => (
    <button className="sd-link" onClick={soon(what)}>
      View All <Icon name="arrow" />
    </button>
  );

  return (
    <ViewContext value={view}>
    <div className={`sd ${light ? "is-light" : ""}`} data-view={view}>
      <header className="sd-top" ref={top}>
        <button className="sd-square sd-burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <Icon name="menu" />
        </button>
        <Link href="/" className="sd-brand" aria-label={`${BRAND.name} home`}>
          <Logo />
          <span>
            <b>{BRAND.name}</b>
            <small>{BRAND.tagline}</small>
          </span>
        </Link>

        <form
          className={`sd-search ${finding ? "is-open" : ""}`}
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (results[0]) go(results[0].target);
          }}
        >
          <Icon name="search" />
          <input
            ref={searchRef}
            type="search"
            value={query}
            placeholder="Search for courses, projects, resources..."
            aria-label="Search the dashboard"
            onFocus={() => setMenu("search")}
            onChange={(e) => {
              setQuery(e.target.value);
              setMenu("search");
            }}
          />
          {menu === "search" && q && (
            <div className="sd-pop">
              {results.map((r) => (
                <button type="button" key={r.kind + r.label} onClick={() => go(r.target)}>
                  <b>{r.label}</b>
                  <small>{r.kind}</small>
                </button>
              ))}
              {!results.length && <p>Nothing matches “{query.trim()}”.</p>}
            </div>
          )}
        </form>

        <div className="sd-actions">
          <button className="sd-ai" onClick={() => go("lobby")}>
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
          <div className="sd-anchor">
            <button
              className="sd-square"
              aria-label={seen ? "Notifications" : `Notifications, ${TASKS.length} new`}
              aria-expanded={menu === "alerts"}
              onClick={() => {
                setMenu(menu === "alerts" ? null : "alerts");
                setSeen(true);
              }}
            >
              <Icon name="bell" />
              {!seen && <i className="sd-dot" />}
            </button>
            {menu === "alerts" && (
              <div className="sd-pop sd-pop-right">
                {TASKS.map((t) => (
                  <button key={t.title} onClick={() => go("tasks")}>
                    <b>{t.title}</b>
                    <small>{t.when}</small>
                  </button>
                ))}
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
                <button onClick={toggleTheme} className="sd-row-btn">
                  <Icon name={light ? "moon" : "sun"} /> {light ? "AMOLED black" : "Light mode"}
                </button>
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
            <span className="sd-brand">
              <Logo />
              <span>
                <b>{BRAND.name}</b>
                <small>{BRAND.tagline}</small>
              </span>
            </span>
            <button className="sd-square" aria-label="Close menu" onClick={() => setDrawer(false)}>
              <Icon name="close" />
            </button>
          </div>
          <nav>
            {NAV.map((item) => {
              const inner = (
                <>
                  <Icon name={item.icon} />
                  <span>{item.label}</span>
                  {item.children && <Icon name="right" className="sd-chev" />}
                </>
              );
              return (
                <div key={item.label}>
                  {item.href ? (
                    <Link href={item.href} className="sd-nav">{inner}</Link>
                  ) : (
                    <button
                      className={`sd-nav ${active === item.label ? "is-on" : ""}`}
                      aria-current={active === item.label ? "page" : undefined}
                      aria-expanded={item.children ? expanded === item.label : undefined}
                      onClick={() => openNav(item)}
                    >
                      {inner}
                    </button>
                  )}
                  {item.children && expanded === item.label && (
                    <div className="sd-sub">
                      {item.children.map((c) => (
                        <Link key={c.label} href={c.href}>{c.label}</Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          <div className="sd-pro">
            <Art file="rocket.webp" />
            <h2>Upgrade to Pro</h2>
            <ul>
              {["Premium Courses", "Industry Projects", "Mentorship & More"].map((t) => (
                <li key={t}>
                  <Icon name="check" /> {t}
                </li>
              ))}
            </ul>
            <button onClick={soon("Lernvo Pro")}>
              Go Pro <Icon name="arrow" />
            </button>
          </div>
        </aside>

        <main className="sd-main">
          {view !== "home" && (
            <div className="sd-back">
              <button onClick={() => go("top")}>
                <Icon name="right" /> Home
              </button>
              <h1>{VIEWS[view].title}</h1>
            </div>
          )}
          <PhoneHome name={name} onGo={go} />
          {IS_SAMPLE && (
            <p className="sd-sample">
              <b>Preview</b> The numbers here are sample data. Your own progress will show once courses open.
            </p>
          )}
          <div className="sd-row sd-r1">
            <section className="sd-hero" aria-label="Welcome">
              <div className="sd-hero-bg" aria-hidden="true" />
              <div className="sd-hero-copy">
                <h1>
                  {greeting()}, {name} <Art file="wave.webp" className="sd-wave" />
                </h1>
                <p>Keep learning, building and launching!</p>
                <div className="sd-level">
                  <strong>
                    <Icon name="star" /> {LEVEL.title}
                  </strong>
                  <em>Level {LEVEL.level}</em>
                  <Bar value={Math.round((LEVEL.xp / LEVEL.next) * 100)} label="XP to the next level" />
                  <small>
                    {LEVEL.xp.toLocaleString("en-IN")} / {LEVEL.next.toLocaleString("en-IN")} XP
                  </small>
                </div>
              </div>
              <Art file="student.webp" className="sd-hero-person" />
            </section>
            {STATS.map((s) => (
              <div key={s.label[0]} className={`sd-stat sd-${s.tone}`}>
                <span className="sd-tile"><Icon name={s.icon} /></span>
                <b>{s.value}</b>
                <span>{s.label[0]}<br />{s.label[1]}</span>
              </div>
            ))}
          </div>

          <div className="sd-row sd-r2">
            <Card
              id="continue"
              title="Continue Learning"
              icon={<Icon name="play" className="sd-hi" />}
              action={
                <button className="sd-dots" aria-label="Go to all courses" onClick={() => go("courses")}>
                  <Icon name="dots" />
                </button>
              }
            >
              <div className="sd-continue">
                <span className="sd-py"><Art file="python.svg" alt="Python" /></span>
                <div>
                  <h3>{CURRENT.course}</h3>
                  <p>{CURRENT.module}</p>
                  <div className="sd-continue-foot">
                    <div>
                      <small><b>{CURRENT.done}%</b> Completed</small>
                      <Bar value={CURRENT.done} label={CURRENT.course} />
                    </div>
                    <button className="sd-primary" onClick={soon("Lessons")}>
                      <Icon name="play" /> Continue
                    </button>
                  </div>
                </div>
              </div>
            </Card>

            <Card id="progress" title="Your Learning Progress" icon={<Icon name="target" className="sd-hi" />}>
              <div className="sd-progress">
                <div className="sd-ring" role="img" aria-label={`Overall progress ${PROGRESS.overall}%`}>
                  <svg viewBox="0 0 104 104" aria-hidden="true">
                    <defs>
                      <linearGradient id="sd-ring-g" x1="0" y1="1" x2="1" y2="0">
                        <stop offset="0" stopColor="#12b5a0" />
                        <stop offset="1" stopColor="#0aa5c4" />
                      </linearGradient>
                    </defs>
                    <circle cx="52" cy="52" r="45" />
                    <circle cx="52" cy="52" r="45" pathLength={100} strokeDasharray={`${PROGRESS.overall} 100`} stroke="url(#sd-ring-g)" />
                  </svg>
                  <b>{PROGRESS.overall}%</b>
                </div>
                <div className="sd-overall">
                  <h3>Overall Progress</h3>
                  <p>{PROGRESS.summary}</p>
                </div>
                <ul className="sd-meters">
                  {PROGRESS.parts.map((p) => (
                    <li key={p.label} className={`sd-${p.tone}`}>
                      <Icon name={p.icon} />
                      <span>{p.label}</span>
                      <Bar value={p.value} tone={p.tone} label={p.label} />
                      <b>{p.value}%</b>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>

            <Card id="streak" title="Learning Streak" className="sd-streak" icon={<Icon name="flame" className="sd-hi" />}>
              <Art file="flame.webp" className="sd-flame" />
              <strong>{STREAK.days} Days</strong>
              <p>Keep going! You&apos;re building a great habit.</p>
              <ol>
                {STREAK.week.map(([day, done]) => (
                  <li key={day} className={done ? "is-done" : ""}>
                    <i>{done && <Icon name="check" />}</i>
                    {day}
                  </li>
                ))}
              </ol>
            </Card>
          </div>

          <div className="sd-row sd-r3">
            <Card
              id="courses"
              title="Recommended for You"
              className="sd-tight"
              icon={<Icon name="sparkle" className="sd-hi sd-plum" />}
              action={
                <>
                  <span className="sd-note">✦ Based on your learning &amp; interests</span>
                  {viewAll("The full course list")}
                </>
              }
            >
              <div className="sd-recs">
                {RECOMMENDED.map((c) => {
                  const title = c.title.join(" ");
                  const on = saved.includes(title);
                  return (
                    <article key={title} className={`sd-rec sd-${c.tone}`}>
                      <span className="sd-tile">
                        {c.image ? <Art file={c.image.replace(ART, "")} /> : <Icon name={c.icon as IconName} />}
                      </span>
                      <h3>{c.title[0]}<br />{c.title[1]}</h3>
                      <span className={`sd-tag sd-${c.levelTone}`}>{c.level}</span>
                      <footer>
                        <small>Opening soon</small>
                        <button
                          className={on ? "is-on" : ""}
                          aria-pressed={on}
                          aria-label={`Save ${title}`}
                          onClick={() => {
                            setSaved(on ? saved.filter((t) => t !== title) : [...saved, title]);
                            flash(on ? `Removed ${title}` : `Saved ${title}`);
                          }}
                        >
                          <Icon name={on ? "check" : "plus"} />
                        </button>
                      </footer>
                    </article>
                  );
                })}
              </div>
            </Card>

            <Card
              id="path"
              title="Your Learning Path"
              icon={<Icon name="pin" className="sd-hi" />}
              action={
                <button className="sd-link sd-boxed" onClick={soon("The full learning path")}>
                  View Path <Icon name="arrow" />
                </button>
              }
            >
              <h3 className="sd-path-name">
                {PATH.name} <span className="sd-tag sd-green">In Progress</span>
              </h3>
              <ol className="sd-steps">
                {PATH.steps.map((s) => (
                  <li key={s.label} className={`is-${s.state}`} aria-current={s.state === "current" ? "step" : undefined}>
                    <i>{s.state === "done" && <Icon name="check" />}</i>
                    <span>{s.label}</span>
                  </li>
                ))}
              </ol>
            </Card>

            <Card id="tasks" title="Upcoming & Tasks" className="sd-tasks" action={viewAll("All tasks")}>
              <ul>
                {TASKS.map((t) => (
                  <li key={t.title}>
                    <button onClick={soon(t.title)}>
                      <span className={`sd-tile sd-${t.tone}`}><Icon name={t.icon} /></span>
                      <span>
                        <b>{t.title}</b>
                        <small>{t.when}</small>
                      </span>
                      <Icon name="right" className="sd-chev" />
                    </button>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="sd-row sd-r4">
            <Card
              id="skills"
              title="My Skills"
              icon={<Icon name="bars" className="sd-hi" />}
              action={
                <button className="sd-link" onClick={soon("The skills page")}>
                  View Skills <Icon name="arrow" />
                </button>
              }
            >
              <ul className="sd-meters sd-skills">
                {SKILLS.map((s) => (
                  <li key={s.label} className={`sd-${s.iconTone}`}>
                    {s.image ? <Art file={s.image.replace(ART, "")} /> : <Icon name={s.icon as IconName} />}
                    <span>{s.label}</span>
                    <Bar value={s.value} tone={s.tone} label={s.label} />
                    <b>{s.value}%</b>
                  </li>
                ))}
              </ul>
            </Card>

            <Card id="certificates" title="My Certifications" icon={<Icon name="award" className="sd-hi" />} action={viewAll("All certificates")}>
              <div className="sd-certs">
                <div className="sd-paper">
                  <b><Logo /> {BRAND.name}</b>
                  <span>Certificate of Completion</span>
                  <strong>{CERTIFICATES.latest}</strong>
                  <i />
                  <Icon name="award" />
                </div>
                <div>
                  <p>
                    <i><Icon name="check" /></i>
                    <span><b>{CERTIFICATES.count}</b>Certificates Earned</span>
                  </p>
                  <button onClick={soon("Certificate downloads")}>
                    <Icon name="download" /> Download
                  </button>
                </div>
              </div>
            </Card>

            <Card id="projects" title="Recent Projects" icon={<Icon name="code" className="sd-hi" />} action={viewAll("All projects")}>
              <div className="sd-project">
                <div className="sd-window" aria-hidden="true">
                  <span /><span /><span /><span /><span />
                </div>
                <div>
                  <h3>{PROJECT.title}</h3>
                  <p>{PROJECT.stack}</p>
                  <span className="sd-tag sd-green"><Icon name="check" /> Completed</span>
                </div>
                <button aria-label="View the project on GitHub" onClick={soon("Project source links")}>
                  <Art file="github.svg" />
                </button>
              </div>
            </Card>

            <Card id="community" title="Community & Support" className="sd-community" icon={<Icon name="user" className="sd-hi" />}>
              <p>Discuss, ask doubts and build together.</p>
              <div>
                <Art file="learners.webp" />
                <span>{COMMUNITY.invite}</span>
                <Link href="/#community" aria-label="Open the community"><Icon name="right" /></Link>
              </div>
            </Card>
          </div>

          <div className="sd-row sd-r5">
            <section className={`sd-milestone ${VIEWS[view]?.cards.includes("milestone") ? "is-shown" : ""}`} aria-labelledby="milestone-title">
              <Art file="trophy.webp" />
              <div>
                <h2 id="milestone-title">Next Milestone</h2>
                <p>Complete “Deep Learning” to unlock the Generative AI Specialization badge.</p>
              </div>
              <Bar value={MILESTONE.value} label="Next milestone" />
              <b>{MILESTONE.value}%</b>
            </section>
            <Card id="explore" title="Explore More" icon={<Icon name="grid" className="sd-hi" />}>
              <div className="sd-explore">
                {EXPLORE.map((e) =>
                  e.href ? (
                    <Link key={e.label} href={e.href} className={`sd-${e.tone}`}>
                      <Icon name={e.icon} /> {e.label}
                    </Link>
                  ) : (
                    <button key={e.label} className={`sd-${e.tone}`} onClick={() => go(e.target!)}>
                      <Icon name={e.icon} /> {e.label}
                    </button>
                  )
                )}
              </div>
            </Card>
          </div>
        </main>
      </div>

      <nav className="sd-tabs" aria-label="Quick links">
        <button className={view === "home" ? "is-on" : ""} onClick={() => go("top")}><Icon name="home" /> Home</button>
        <button className={view === "courses" ? "is-on" : ""} onClick={() => go("courses")}><Icon name="cap" /> Courses</button>
        <button className="sd-tab-lobby" onClick={() => go("lobby")}><i><Icon name="terminal" /></i> Lobby</button>
        <button className={view === "tasks" ? "is-on" : ""} onClick={() => go("tasks")}><Icon name="clipcheck" /> Tasks</button>
        <button onClick={() => setDrawer(true)} aria-expanded={drawer}><Icon name="menu" /> Menu</button>
      </nav>

      <dialog
        ref={lobbyRef}
        className="sd-lobby"
        aria-labelledby="lobby-title"
        onClose={() => setLobby(false)}
        onClick={(e) => e.target === e.currentTarget && setLobby(false)}
      >
        <div>
          <header>
            <span className="sd-lobby-icon"><Icon name="terminal" /></span>
            <button className="sd-square" aria-label="Close" onClick={() => setLobby(false)}><Icon name="close" /></button>
          </header>
          <h2 id="lobby-title">{LOBBY.name}</h2>
          <p>{LOBBY.line}.</p>
          <ol>
            {LOBBY.steps.map(([title, text]) => (
              <li key={title}>
                <b>{title}</b>
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <p className="sd-lobby-note">The Python game is being built. It will open here.</p>
          <button className="sd-primary" onClick={() => { setLobby(false); go("continue"); }}>
            <Icon name="play" /> Continue Python course
          </button>
        </div>
      </dialog>

      <div className={`sd-toast ${toast.on ? "is-on" : ""}`} role="status">{toast.text}</div>
    </div>
    </ViewContext>
  );
}

/** The one-page home screen shown on phones. */
function PhoneHome({ name, onGo }: { name: string; onGo: (target: string) => void }) {
  return (
    <div className="sd-phone">
      <section className="sd-ph-hero" aria-label="Welcome">
        <p>{greeting()}</p>
        <h1>{name}</h1>
        <div>
          <span>Level {LEVEL.level} · {LEVEL.xp.toLocaleString("en-IN")} / {LEVEL.next.toLocaleString("en-IN")} XP</span>
          <Bar value={Math.round((LEVEL.xp / LEVEL.next) * 100)} label="XP to the next level" />
        </div>
        <Art file="student.webp" />
      </section>

      <ul className="sd-ph-stats" aria-label="Your numbers">
        {STATS.map((s) => (
          <li key={s.label[0]} className={`sd-${s.tone}`}>
            <b>{s.value}</b>
            <span>{s.label[0] === "Day" ? "Day streak" : s.label[0]}</span>
          </li>
        ))}
      </ul>
      {IS_SAMPLE && <p className="sd-ph-note">Sample numbers until your courses open</p>}

      <button className="sd-ph-course" onClick={() => onGo("continue")}>
        <span className="sd-py"><Art file="python.svg" /></span>
        <span>
          <b>{CURRENT.course}</b>
          <Bar value={CURRENT.done} label={CURRENT.course} />
          <small>{CURRENT.done}% completed</small>
        </span>
        <i><Icon name="play" /></i>
      </button>

      <button className="sd-ph-lobby" onClick={() => onGo("lobby")}>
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
              {t.label}
            </>
          );
          return t.href ? (
            <Link key={t.label} href={t.href} className={`sd-${t.tone}`}>{inner}</Link>
          ) : (
            <button key={t.label} className={`sd-${t.tone}`} onClick={() => onGo(t.target!)}>{inner}</button>
          );
        })}
      </div>
    </div>
  );
}
