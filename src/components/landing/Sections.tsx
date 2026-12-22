import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/home/Icons";
import { COURSES, COURSE_GROUPS, courseById } from "@/lib/courses";
import { FAQ } from "@/lib/faq";

export function Hero() {
  return (
    <section className="lp-hero" id="top">
      <div className="lp-wrap lp-hero-in">
        {/* On phones the picture comes first; on wide screens it sits beside the words. */}
        <div className="lp-people-box min-[960px]:order-2">
          <Image
            src="/home/people-cutout.webp"
            alt="A student, a young professional and an older learner at a desk with a Lernvo AI laptop"
            width={1380}
            height={672}
            preload
            fetchPriority="high"
            sizes="(min-width: 960px) 62vw, 118vw"
            className="lp-people"
          />
        </div>
        <div className="lp-copy">
          <h1>Learn AI by building real things.</h1>
          <p className="lp-lead">
            Lernvo AI teaches you coding, AI and data science through short practice, real projects and a tutor who is always
            awake. Python opens first.
          </p>
          <div className="lp-actions">
            <Link href="#practice" className="lp-btn is-main">
              Solve your first question
            </Link>
            <Link href="#courses" className="lp-btn is-ghost">
              See the courses
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const PATHS = [
  { t: "AI and machine learning", d: "Train models, build chatbots and put AI agents to work.", role: "For AI and ML engineers", href: "/courses#ai-ml" },
  { t: "Data", d: "Clean messy data, find the pattern and explain it to people.", role: "For data analysts and data scientists", href: "/courses#data" },
  { t: "Web and cloud", d: "Build full apps, put them online and keep them running.", role: "For full-stack and cloud engineers", href: "/courses#full-stack" },
];

export function Branches() {
  return (
    <section id="how" className="lp-branch lp-sec">
      <div className="lp-wrap">
        <h2>One start. Three directions.</h2>
        <p className="lp-lead">You don&apos;t have to choose a career on day one. Learn Python first, then follow the line that excites you.</p>
        <div className="lp-map">
          <svg viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="lp-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="480" y2="0">
                <stop offset="0" stopColor="#ffc629" />
                <stop offset=".45" stopColor="#22c3ff" />
                <stop offset="1" stopColor="#2d6bff" />
              </linearGradient>
            </defs>
            <path pathLength={1} stroke="url(#lp-g)" d="M10 466 H190 C340 466 330 93 474 93" />
            <path pathLength={1} stroke="url(#lp-g)" d="M10 466 H190 C350 466 340 280 474 280" />
            <path pathLength={1} stroke="url(#lp-g)" d="M10 466 H474" />
          </svg>
          <div className="lp-start">
            <b>Start with Python</b>
            <p style={{ marginTop: 10 }}>No experience needed. It is the base for all three.</p>
          </div>
          <ul className="lp-nodes">
            {PATHS.map((p) => (
              <li key={p.t} className="lp-node">
                <Link href={p.href}>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                  <small>{p.role}</small>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const slug = (g: string) => g.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const LABEL: Record<string, string> = { Languages: "Programming languages", "Cyber Security": "Cybersecurity", Data: "Data science" };

export function Courses() {
  const python = courseById("python")!;
  return (
    <section id="courses" className="lp-sec">
      <div className="lp-wrap">
        <div className="lp-courses-head">
          <h2>Python first. <span className="nb">{COURSES.length - 1} more</span> on the way.</h2>
          <p className="lp-lead">Every course has short lessons, practice in the browser and a project you can show.</p>
        </div>
        <div className="lp-courses">
          <div className="lp-python">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/courses/python.svg" alt="" width={210} height={210} loading="lazy" />
            <h3>Python</h3>
            <p>Opening first. Made for complete beginners.</p>
            <ul>
              {python.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <Link href="/courses/python" className="lp-btn">
              Look inside the course
            </Link>
          </div>
          <ul className="lp-groups">
            {COURSE_GROUPS.map((g) => {
              const list = COURSES.filter((c) => c.group === g);
              const icons = [...new Set(list.map((c) => c.icon).filter(Boolean))].slice(0, 4);
              return (
                <li key={g}>
                  <Link href={`/courses#${slug(g)}`}>
                    <b>{LABEL[g] ?? g}</b>
                    <span className="lp-icons" aria-hidden="true">
                      {icons.map((i) => (
                        <i key={i}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={`/courses/${i}.svg`} alt="" loading="lazy" width={22} height={22} />
                        </i>
                      ))}
                    </span>
                    <span className="n">{list.length} courses</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Projects() {
  return (
    <section id="projects" className="lp-sec">
      <div className="lp-wrap">
        <h2>Finish with something you can show.</h2>
        <p className="lp-lead" style={{ marginTop: 18 }}>
          Marks sit on a certificate. A project has a link you can send to a recruiter. These are three you will build.
        </p>
        <div className="lp-builds">
          <article className="lp-build">
            <div className="lp-screen" style={{ background: "#22c3ff" }} aria-hidden="true">
              <div>
                <strong style={{ fontSize: 19 }}>Resume match: 82%</strong>
                <div style={{ height: 16 }} />
                Python
                <div className="lp-meter"><i style={{ width: "92%" }} /></div>
                SQL
                <div className="lp-meter"><i style={{ width: "78%" }} /></div>
                Communication
                <div className="lp-meter"><i style={{ width: "64%" }} /></div>
                <strong>Add one SQL project to score higher.</strong>
              </div>
            </div>
            <h3>Resume scorer</h3>
            <p>Reads a resume and a job post, then says how well they match.</p>
            <p>Python, language processing, Streamlit</p>
          </article>
          <article className="lp-build">
            <div className="lp-screen" style={{ background: "#ffc629" }} aria-hidden="true">
              <div>
                <strong>hostel-rules.pdf</strong>
                <p style={{ margin: "16px 0 12px auto", width: "fit-content", padding: "10px 14px", borderRadius: "16px 16px 4px 16px", background: "#1244f0", color: "#fff" }}>
                  What time does the gate close?
                </p>
                <p style={{ margin: 0, padding: "10px 14px", borderRadius: "16px 16px 16px 4px", background: "#eaf1ff" }}>
                  10 PM on weekdays and 11 PM on Saturday. That is on page 4.
                </p>
              </div>
            </div>
            <h3>Chat with a PDF</h3>
            <p>Ask any document a question and get the answer with its page number.</p>
            <p>LLMs, LangChain, vector database</p>
          </article>
          <article className="lp-build">
            <div className="lp-screen" style={{ background: "#07153d" }} aria-hidden="true">
              <div>
                <strong style={{ fontSize: 19 }}>Sales, January to June</strong>
                <div className="lp-bars">
                  {[38, 52, 45, 66, 74, 96].map((h) => (
                    <i key={h} style={{ height: `${h}%` }} />
                  ))}
                </div>
                <p style={{ margin: "12px 0 0" }}>June was the best month.</p>
              </div>
            </div>
            <h3>Sales dashboard</h3>
            <p>Turn a messy spreadsheet into charts that answer a real question.</p>
            <p>Pandas, SQL, Power BI</p>
          </article>
        </div>
      </div>
    </section>
  );
}

const mail = (who: string) => `mailto:hello@lernvoai.com?subject=${encodeURIComponent(`${who} partnership with Lernvo AI`)}`;

export function About() {
  return (
    <section id="about" className="lp-about lp-sec">
      <div className="lp-wrap">
        <h2>College teaches you the theory. We help you use it.</h2>
        <div className="lp-about-cols">
          <p className="lp-lead">
            Companies ask one simple question: what can you build? Lernvo AI is the bridge between knowing a topic and being
            able to work with it, so your first job doesn&apos;t feel like a first attempt.
          </p>
          <p className="lp-lead">
            It is made for college students before placements, freshers looking for a first role, professionals moving into AI,
            and anyone who has never written a line of code.
          </p>
        </div>
        <div className="lp-partners" id="business">
          <div>
            <h3>For colleges</h3>
            <p>Bring skill programs, hands-on labs and placement preparation to your campus.</p>
            <a className="lp-link" href={mail("For Colleges")}>Email us about your college</a>
          </div>
          <div>
            <h3>For companies</h3>
            <p>Train your team in AI, data and cloud with a path planned around your work.</p>
            <a className="lp-link" href={mail("For Companies")}>Email us about your team</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section id="faq" className="lp-sec">
      <div className="lp-wrap lp-faq">
        <h2>Good questions</h2>
        <div>
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Icon.plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Close() {
  return (
    <section className="lp-close lp-sec" id="contact">
      <div className="lp-wrap">
        <h2>Your first line of code is waiting.</h2>
        <p className="lp-lead">Create a free account and be ready when Python opens.</p>
        <Link href="/signup" className="lp-btn">
          Create free account
        </Link>
      </div>
    </section>
  );
}
