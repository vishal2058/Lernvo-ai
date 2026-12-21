import type { Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader, { Logo } from "@/components/home/SiteHeader";
import CategoryRail from "@/components/home/CategoryRail";
import { HeroVisual, Ring, Robot } from "@/components/home/Art";
import { Icon } from "@/components/home/Icons";

export const viewport: Viewport = { themeColor: "#f5f9ff" };

const PILLARS = [
  { label: "Learn", icon: <Icon.bolt className="h-5 w-5 text-amber-400" /> },
  { label: "Build", icon: <Icon.code className="h-5 w-5 text-violet-500" /> },
  { label: "Launch", icon: <Icon.rocket className="h-5 w-5 text-[#1673ff]" /> },
  { label: "Grow", icon: <Icon.chart className="h-5 w-5 text-indigo-500" /> },
];

const TRACKS = [
  {
    title: "Python Zero to Hero",
    level: "Beginner",
    tag: "Programming",
    desc: "Variables to OOP, files, APIs and automation. The best first language for AI.",
    build: "Build: CLI tools, web scraper, automation bots",
    grad: "from-[#1673ff] to-[#22b8ff]",
    icon: Icon.code,
  },
  {
    title: "AI/ML Engineer Program",
    level: "Intermediate",
    tag: "AI & ML",
    desc: "NumPy, pandas, scikit-learn, deep learning with PyTorch and model deployment.",
    build: "Build: price predictor, image classifier, recommender",
    grad: "from-[#4f46e5] to-[#1673ff]",
    icon: Icon.brain,
  },
  {
    title: "Generative AI & LLMs",
    level: "Intermediate",
    tag: "Generative AI",
    desc: "Prompting, embeddings, RAG with LangChain and vector databases, AI agents.",
    build: "Build: chat-with-PDF app, AI agent, custom chatbot",
    grad: "from-[#7c3aed] to-[#c026d3]",
    icon: Icon.bolt,
  },
  {
    title: "Full-Stack Web with AI",
    level: "Beginner → Pro",
    tag: "Development",
    desc: "HTML, CSS, JavaScript, React, Next.js, Node and databases, all with an AI pair programmer.",
    build: "Build: portfolio, SaaS dashboard, e-commerce store",
    grad: "from-[#059669] to-[#10b981]",
    icon: Icon.layers,
  },
  {
    title: "Cloud & DevOps",
    level: "Intermediate",
    tag: "Cloud",
    desc: "Linux, Git, Docker, CI/CD, AWS and Vercel. Ship and scale what you build.",
    build: "Build: dockerised API, automated deploy pipeline",
    grad: "from-[#0284c7] to-[#38bdf8]",
    icon: Icon.cloud,
  },
  {
    title: "Cybersecurity Essentials",
    level: "Beginner",
    tag: "Security",
    desc: "Networks, web security, OWASP top 10 and safe coding habits for every developer.",
    build: "Build: secure login system, security audit report",
    grad: "from-[#e11d48] to-[#fb7185]",
    icon: Icon.shield,
  },
];

const STEPS = [
  { n: "01", title: "Learn", desc: "Short video lessons, notes and quizzes. Your AI tutor explains anything in simple words.", icon: Icon.book },
  { n: "02", title: "Build", desc: "Practise in the browser code editor with instant feedback, hints and test cases.", icon: Icon.code },
  { n: "03", title: "Launch", desc: "Turn every module into a live project you can deploy and share with a link.", icon: Icon.rocket },
  { n: "04", title: "Grow", desc: "Earn certificates, build a portfolio and get career-ready for real jobs.", icon: Icon.chart },
];

const AUDIENCE = [
  { icon: "🎓", title: "Students", desc: "Go beyond the syllabus. Build real projects and a portfolio before you graduate.", points: ["Project-based learning", "Exam-friendly notes", "Coding practice daily"] },
  { icon: "💼", title: "Professionals", desc: "Upskill into AI, cloud and full-stack roles at your own pace, around your job.", points: ["Career tracks", "Real-world case studies", "Certificates"] },
  { icon: "🌱", title: "Beginners", desc: "Never coded before? Start from zero with friendly lessons and an AI tutor that never judges.", points: ["Zero-to-hero paths", "Simple explanations", "Step-by-step practice"] },
];

export default function Home() {
  return (
    <div className="hp relative flex min-h-dvh flex-1 flex-col overflow-x-clip bg-[#f5f9ff] text-[#0b1b3f]">
      {/* background washes */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[900px]">
        <div className="absolute -left-40 -top-40 h-[520px] w-[520px] rounded-full bg-[#cfe3ff] opacity-70 blur-3xl" />
        <div className="absolute -right-32 top-20 h-[480px] w-[480px] rounded-full bg-[#dceaff] opacity-80 blur-3xl" />
        <div className="hp-dots absolute inset-0" />
      </div>

      <SiteHeader />

      <main className="relative z-10 flex-1 pb-24 lg:pb-0">
        {/* ---------- Hero ---------- */}
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pb-10 pt-6 sm:px-6 sm:pt-10 lg:grid-cols-[1.05fr_1fr] lg:px-8 lg:pt-14">
          <div className="hp-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-1.5 text-sm font-semibold text-[#0b1b3f] shadow-sm">
              <Icon.globe className="h-4 w-4 text-[#1673ff]" /> Global Tech Learning Platform
            </span>
            <h1 className="mt-5 text-[38px] font-extrabold leading-[1.06] tracking-tight sm:text-5xl lg:text-[50px] xl:text-[58px]">
              Learn. Build. Launch
              <br />
              Real Products.
              <br />
              <span className="bg-gradient-to-r from-[#1673ff] to-[#22b8ff] bg-clip-text text-transparent">With AI.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              A practical, project-based platform to learn programming, development, cloud and AI, for everyone from
              beginners to professionals.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/login"
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-[#1673ff] px-7 py-3.5 text-base font-semibold text-white shadow-xl shadow-blue-500/30 transition hover:bg-[#0b5bd3]"
              >
                Start Learning <Icon.arrow className="h-5 w-5 transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="#courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#1673ff]/40 bg-white px-7 py-3.5 text-base font-semibold text-[#0b1b3f] transition hover:border-[#1673ff] hover:text-[#1673ff]"
              >
                <Icon.play className="h-4 w-4" /> Explore Courses
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
              {PILLARS.map((p) => (
                <span key={p.label} className="flex items-center gap-2 text-base font-semibold">
                  {p.icon}
                  {p.label}
                </span>
              ))}
            </div>
          </div>
          <div className="hp-in [animation-delay:0.15s]">
            <HeroVisual />
          </div>
        </section>

        {/* ---------- Categories ---------- */}
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <CategoryRail />
        </section>

        {/* ---------- Feature trio ---------- */}
        <section className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8" id="ai-tutor">
          <div className="relative overflow-hidden rounded-3xl border border-blue-100 bg-gradient-to-br from-[#e8f2ff] to-white p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <Robot className="h-24 w-24 shrink-0" />
              <div>
                <h3 className="flex items-center gap-1.5 text-xl font-bold">
                  <span className="text-[#1673ff]">✦</span> AI Tutor
                </h3>
                <p className="mt-1 text-sm text-slate-600">Your personal learning buddy. Ask, learn, practise and build with AI, 24×7.</p>
                <Link href="/login" className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#1673ff] px-4 py-2 text-sm font-semibold text-white shadow-md shadow-blue-500/30 transition hover:bg-[#0b5bd3]">
                  Ask AI Tutor <Icon.arrow className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold">My Learning Progress</h3>
            <div className="mt-4 flex items-center gap-5">
              <Ring value={72} size={92} />
              <div className="min-w-0 flex-1">
                <div className="font-bold">AI Product Builder</div>
                <div className="text-sm text-slate-500">Module 8 of 11</div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-blue-100">
                  <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-[#22b8ff] to-[#1673ff]" />
                </div>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">Streaks, XP and progress tracking keep you moving every day.</p>
          </div>
          <div id="projects" className="relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h3 className="text-xl font-bold">Build Real Projects</h3>
            <p className="mt-1 max-w-[60%] text-sm text-slate-600">Turn your learning into live, real-world products.</p>
            <Link href="/login" className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-[#1673ff] px-4 py-2 text-sm font-semibold text-[#1673ff] transition hover:bg-blue-50">
              Explore Projects <Icon.arrow className="h-4 w-4" />
            </Link>
            <div className="absolute -bottom-3 -right-3 w-40 rotate-[-8deg] rounded-xl border-4 border-[#1d2433] bg-[#0b1324] p-2.5 shadow-xl">
              {["w-3/4 bg-[#c792ea]", "w-1/2 bg-[#82aaff]", "w-5/6 bg-slate-500", "w-2/3 bg-[#82aaff]", "w-1/3 bg-emerald-400"].map((c, i) => (
                <div key={i} className={`mb-1.5 h-1.5 rounded-full ${c}`} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Tracks ---------- */}
        <section id="courses" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#1673ff]">Learning paths</span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Pick a path. Build as you learn.</h2>
            </div>
            <p className="max-w-md text-slate-600">Every path ends with projects you can deploy, so you finish with a portfolio, not just notes.</p>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TRACKS.map((t) => (
              <Link
                key={t.title}
                href="/login"
                className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-blue-500/10"
              >
                <div className={`relative h-32 bg-gradient-to-br ${t.grad} p-5`}>
                  <div className="hp-dots-light absolute inset-0 opacity-40" />
                  <span className="relative rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">{t.tag}</span>
                  <t.icon className="absolute bottom-4 right-5 h-14 w-14 text-white/90 transition group-hover:scale-110" />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-lg font-bold">{t.title}</h3>
                    <span className="shrink-0 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-[#1673ff]">{t.level}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.desc}</p>
                  <p className="mt-3 text-xs font-medium text-slate-500">{t.build}</p>
                  <span className="mt-auto flex items-center gap-1.5 pt-4 text-sm font-semibold text-[#1673ff]">
                    Start this path <Icon.arrow className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[2rem] bg-[#0b1b3f] p-7 text-white sm:p-10">
            <div className="text-center">
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#7cc4ff]">How Lernvo works</span>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">From first line of code to launched product</h2>
            </div>
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s) => (
                <div key={s.n} className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                  <span className="absolute right-5 top-4 font-mono text-3xl font-bold text-white/10">{s.n}</span>
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1673ff]">
                    <s.icon className="h-6 w-6 text-white" />
                  </span>
                  <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-300">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Audience ---------- */}
        <section id="community" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#1673ff]">Made for everyone</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Wherever you start, Lernvo meets you there</h2>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {AUDIENCE.map((a) => (
              <div key={a.title} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-2xl">{a.icon}</span>
                <h3 className="mt-4 text-xl font-bold">{a.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{a.desc}</p>
                <ul className="mt-4 space-y-2">
                  {a.points.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm font-medium">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100">
                        <Icon.check className="h-3 w-3 text-emerald-600" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ---------- Arcade ---------- */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid items-center gap-6 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1673ff] to-[#0b3fa8] p-7 text-white sm:p-10 md:grid-cols-[1.2fr_1fr]">
            <div>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em]">Lernvo Arcade</span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">Take a break. Play. Come back sharper.</h2>
              <p className="mt-3 max-w-lg text-blue-100">
                Free mini-games for learners: shoot drones in your own room with AR Drone Sniper, or race through neon
                traffic in Lernvo Racer.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href="/play/sniper" className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0b3fa8] shadow-lg transition hover:bg-blue-50">
                  🎯 Play Drone Sniper
                </Link>
                <Link href="/play" className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold transition hover:bg-white/10">
                  🏎️ Play Racer
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                ["🛸", "Drone Sniper AR", "Camera + gyro aiming"],
                ["🎯", "Friend Tag", "Eye · nose · headshot"],
                ["🌆", "Free World", "Neon night city"],
                ["🏁", "Lernvo Racer", "Dodge & level up"],
              ].map(([i, t, d]) => (
                <div key={t} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
                  <div className="text-2xl">{i}</div>
                  <div className="mt-2 text-sm font-bold">{t}</div>
                  <div className="text-xs text-blue-100">{d}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Business + CTA ---------- */}
        <section id="business" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-10 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm">
              <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#1673ff]">For Business & Colleges</span>
              <h3 className="mt-2 text-2xl font-extrabold">Train your team or classroom</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Custom learning paths, progress reports and AI-assisted assessments for companies, colleges and coaching
                institutes.
              </p>
              <a href="mailto:hello@lernvoai.com" className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-[#1673ff] px-5 py-2.5 text-sm font-semibold text-[#1673ff] transition hover:bg-blue-50">
                Talk to us <Icon.arrow className="h-4 w-4" />
              </a>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#e8f2ff] to-[#d4e6ff] p-7">
              <h3 className="text-2xl font-extrabold">Get the Lernvo app</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-600">
                Install Lernvo AI on your phone from the browser menu (&quot;Add to Home screen&quot;). It works offline too.
              </p>
              <Link href="/login" className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-[#1673ff] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/30 transition hover:bg-[#0b5bd3]">
                Start Learning free <Icon.arrow className="h-4 w-4" />
              </Link>
              <Image src="/logo.png" alt="Lernvo AI logo" width={160} height={160} className="absolute -bottom-6 -right-6 h-36 w-36 rotate-[-10deg] opacity-90 sm:h-40 sm:w-40" />
            </div>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="relative z-10 border-t border-slate-200 bg-white pb-24 lg:pb-0">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Logo compact />
            <p className="mt-3 max-w-xs text-sm text-slate-500">Learn All Development with AI. Learn · Build · Launch.</p>
            <p className="mt-3 text-sm font-semibold text-[#1673ff]">lernvoai.com</p>
          </div>
          {[
            ["Learn", [["Courses", "#courses"], ["AI Tutor", "#ai-tutor"], ["Projects", "#projects"]]],
            ["Platform", [["Dashboard", "/dashboard"], ["Arcade", "/play"], ["Log in", "/login"]]],
            ["Company", [["For Business", "#business"], ["Community", "#community"], ["Contact", "mailto:hello@lernvoai.com"]]],
          ].map(([h, links]) => (
            <div key={h as string}>
              <h4 className="text-sm font-bold">{h as string}</h4>
              <ul className="mt-3 space-y-2 text-sm text-slate-500">
                {(links as string[][]).map(([l, href]) => (
                  <li key={l}>
                    <Link href={href} className="transition hover:text-[#1673ff]">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">© 2026 Lernvo AI. All rights reserved.</div>
      </footer>

      {/* ---------- Mobile tab bar ---------- */}
      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5">
          {[
            ["Home", "/", Icon.home],
            ["Courses", "#courses", Icon.book],
            ["Progress", "/dashboard", Icon.chart],
            ["Projects", "#projects", Icon.layers],
            ["Profile", "/dashboard", Icon.user],
          ].map(([label, href, I], i) => {
            const Ico = I as (p: { className?: string }) => React.ReactNode;
            return (
              <Link key={label as string} href={href as string} className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-medium ${i === 0 ? "text-[#1673ff]" : "text-slate-500"}`}>
                <Ico className="h-6 w-6" />
                {label as string}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
