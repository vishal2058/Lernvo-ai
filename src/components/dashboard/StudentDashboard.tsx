"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { Icon, Mark, type IconName } from "./icons";
import {
  BRAND, CERTIFICATES, COMMUNITY, CURRENT, EXPLORE, IS_SAMPLE, LEVEL, MILESTONE, NAV, PATH, PROGRESS, PROJECT,
  RECOMMENDED, SEARCH, SKILLS, STATS, STREAK, TASKS, type NavItem, type Tone,
} from "./data";
import "./dashboard.css";

type Props = { name: string; email?: string; photo?: string | null; onLogout: () => void };

const ART = "/dashboard/";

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
    <section id={id} className={`sd-card ${className}`} aria-labelledby={`${id}-title`}>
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
  const [toast, setToast] = useState({ text: "", on: false });
  const top = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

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
    const opener = menuButton.current;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("button, a")?.focus();
    return () => {
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [drawer]);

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

  const openNav = (item: NavItem) => {
    if (item.children) return setExpanded((v) => (v === item.label ? null : item.label));
    setActive(item.label);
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
    <div className="sd">
      <header className="sd-top" ref={top}>
        <button ref={menuButton} className="sd-square sd-burger" aria-label="Open menu" aria-expanded={drawer} onClick={() => setDrawer(true)}>
          <Icon name="menu" />
        </button>
        <Link href="/" className="sd-brand" aria-label={`${BRAND.name} home`}>
          <Mark />
          <span>
            <b>{BRAND.name}</b>
            <small>{BRAND.tagline}</small>
          </span>
        </Link>

        <form
          className="sd-search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            if (results[0]) go(results[0].target);
          }}
        >
          <Icon name="search" />
          <input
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
          <Link href="/#ai-tutor" className="sd-ai">
            <Icon name="sparkle" /> <span>AI Assistant</span>
          </Link>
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
              <Mark />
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
                  {greeting()}, {name} <span aria-hidden="true">👋</span>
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
                <Art file="python-course.webp" alt="Python" />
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
                  <b><Mark /> {BRAND.name}</b>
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
                <Art file="project-tablet.webp" />
                <div>
                  <h3>{PROJECT.title}</h3>
                  <p>{PROJECT.stack}</p>
                  <span className="sd-tag sd-green"><Icon name="check" /> Completed</span>
                </div>
                <button aria-label="View the project on GitHub" onClick={soon("Project source links")}>
                  <Art file="github.webp" />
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
            <section className="sd-milestone" aria-labelledby="milestone-title">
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
        {([["Home", "home", "top"], ["Courses", "cap", "courses"], ["Projects", "code", "projects"], ["Tasks", "clipcheck", "tasks"]] as [string, IconName, string][]).map(
          ([label, icon, target]) => (
            <button key={label} onClick={() => go(target)}>
              <Icon name={icon} />
              {label}
            </button>
          )
        )}
        <Link href="/#ai-tutor">
          <Icon name="sparkle" />
          AI Assistant
        </Link>
      </nav>

      <div className={`sd-toast ${toast.on ? "is-on" : ""}`} role="status">{toast.text}</div>
    </div>
  );
}
