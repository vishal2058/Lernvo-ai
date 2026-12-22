import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { Icon } from "./Icons";
import { Eyebrow, Heading, card } from "./Sections";
import { Logo } from "./SiteHeader";

// ---------------------------------------------------------------- AI Tutor preview

export function TutorSection() {
  return (
    <section id="ai-tutor" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <Reveal>
          <Eyebrow>AI Tutor</Eyebrow>
          <h2 className="mt-4 text-[27px] font-extrabold leading-[1.12] tracking-[-0.02em] text-[#0b1437] sm:text-[42px]">
            A personal mentor that <span className="text-[#1a7cf5]">never sleeps</span>
          </h2>
          <p className="mt-2.5 text-[16px] leading-normal text-[#4a5578] sm:mt-4 sm:text-lg sm:leading-relaxed">
            Stuck on a concept at 2 AM? Ask Lernvo AI Tutor. It explains in simple words, gives examples, reviews your
            code and creates practice questions just for you.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-7 sm:gap-3">
            {[
              [Icon.chat, "Ask a doubt", "#1a7cf5"],
              [Icon.book, "Explain concept", "#7c3aed"],
              [Icon.target, "Generate practice", "#e5374f"],
              [Icon.code, "Code review", "#0e9f6e"],
            ].map(([I, t, c]) => {
              const Ico = I as (p: { className?: string }) => React.ReactNode;
              return (
                <div key={t as string} className={`flex items-center gap-2.5 ${card} px-3 py-3 sm:px-4 sm:py-3.5`}>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#f3f6fc]" style={{ color: c as string }}>
                    <Ico className="h-5 w-5" />
                  </span>
                  <span className="text-[15px] font-semibold text-[#0b1437]">{t as string}</span>
                </div>
              );
            })}
          </div>
          <Link href="/login" className="hp-shine mt-5 flex items-center justify-center gap-2 sm:mt-8 sm:inline-flex rounded-xl bg-[#1a7cf5] px-7 py-3.5 text-[17px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(22,115,255,0.9)] transition hover:bg-[#0b66e0]">
            Chat with AI Tutor <Icon.arrow className="h-5 w-5" />
          </Link>
        </Reveal>

        <Reveal delay={150} className="max-sm:hidden">
          <div className="relative">
            <div className="absolute -inset-6 rounded-[40px] bg-gradient-to-br from-[#d6e7ff] to-[#eef4ff] blur-2xl" />
            <div className={`relative overflow-hidden ${card}`}>
              <div className="flex items-center gap-3 border-b border-[#eef2f9] px-5 py-4">
                <Image src="/home/robot.webp" alt="" width={360} height={444} className="hp-fade-soft h-11 w-auto" />
                <div>
                  <div className="font-bold text-[#0b1437]">Lernvo AI Tutor</div>
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#16a34a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#16a34a]" /> Online · your learning assistant
                  </div>
                </div>
              </div>
              <div className="hp-chat space-y-4 bg-[#fafcff] p-5">
                <div className="ml-auto max-w-[80%] rounded-2xl rounded-tr-md bg-[#1a7cf5] px-4 py-3 text-[15px] text-white shadow-md">
                  I can&apos;t understand the difference between parameters and return value 😕
                </div>
                <div className="max-w-[88%] rounded-2xl rounded-tl-md bg-white px-4 py-3 text-[15px] leading-relaxed text-[#1c2445] ring-1 ring-[#e7edf8]">
                  No problem! Here&apos;s a simple way to think about it 👇
                  <ul className="mt-2 space-y-1">
                    <li>
                      • <b>Parameter</b> → the <i>input</i> a function receives
                    </li>
                    <li>
                      • <b>Return value</b> → the <i>output</i> it gives back
                    </li>
                  </ul>
                  <pre className="mt-3 overflow-x-auto rounded-xl bg-[#0b1437] p-3 font-mono text-[13px] leading-relaxed text-[#e6edf7]">
                    <span className="text-[#c792ea]">def</span> <span className="text-[#82aaff]">square</span>(x):{"\n"}
                    {"    "}
                    <span className="text-[#c792ea]">return</span> x * x{"\n\n"}
                    <span className="text-[#82aaff]">print</span>(square(<span className="text-[#f78c6c]">4</span>)){"  "}
                    <span className="text-[#5c7099]"># 16</span>
                  </pre>
                  <div className="mt-2">
                    Here <code className="rounded bg-[#eef3fb] px-1">x</code> is the parameter and <code className="rounded bg-[#eef3fb] px-1">x * x</code> is the
                    return value. Want a practice question? 🚀
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {["Give an example", "Explain with diagram", "Practice questions"].map((s) => (
                    <span key={s} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#1a7cf5] ring-1 ring-[#d4e5ff]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-3 border-t border-[#eef2f9] px-5 py-3.5">
                <span className="flex-1 text-sm text-[#8a94b3]">Ask anything about this lesson…</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#1a7cf5] text-white">
                  <Icon.arrow className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Projects

const PROJECTS = [
  { t: "AI Resume Analyzer", d: "Score resumes against job descriptions using NLP.", tags: ["Python", "NLP", "Streamlit"], g: "from-[#1a7cf5] to-[#22c3ff]", icon: Icon.clipboard },
  { t: "Chat with your PDF", d: "A RAG chatbot that answers questions from any document.", tags: ["LLMs", "LangChain", "Vector DB"], g: "from-[#7c3aed] to-[#d946ef]", icon: Icon.chat },
  { t: "Sales Insights Dashboard", d: "Clean real sales data and build an interactive dashboard.", tags: ["Pandas", "SQL", "Power BI"], g: "from-[#0e9f6e] to-[#34d399]", icon: Icon.bars },
  { t: "Movie Recommender", d: "Recommend movies with collaborative filtering.", tags: ["ML", "Scikit-learn", "API"], g: "from-[#f5841f] to-[#fbbf24]", icon: Icon.brain },
  { t: "Full-Stack E-commerce", d: "Store with cart, payments test mode and admin panel.", tags: ["React", "Node.js", "MongoDB"], g: "from-[#2563eb] to-[#60a5fa]", icon: Icon.layers },
  { t: "Deploy on the Cloud", d: "Dockerise an app and ship it with a CI/CD pipeline.", tags: ["Docker", "AWS", "GitHub Actions"], g: "from-[#0891b2] to-[#38bdf8]", icon: Icon.cloud },
];

export function ProjectsSection() {
  return (
    <section id="projects" className="scroll-mt-24 bg-white py-10 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <Heading eyebrow="Build real projects" title="Your portfolio speaks louder than marks" sub="Every program ends with projects you deploy and share, so recruiters can see what you can do." />
        <div className="m-rail mt-6 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p, i) => (
            <Reveal key={p.t} delay={(i % 3) * 90}>
              <Link href="/login" className={`group block h-full overflow-hidden ${card} transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-28px_rgba(22,90,200,0.6)]`}>
                <div className={`relative h-32 overflow-hidden sm:h-36 bg-gradient-to-br ${p.g}`}>
                  <div className="hp-dots-light absolute inset-0 opacity-40" />
                  <div className="absolute bottom-[-18px] left-6 right-10 rounded-t-xl bg-[#0b1437]/90 p-3 shadow-2xl transition duration-500 group-hover:-translate-y-2">
                    <div className="mb-2 flex gap-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ff5f57]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#febc2e]" />
                      <span className="h-1.5 w-1.5 rounded-full bg-[#28c840]" />
                    </div>
                    {["w-3/4 bg-[#c792ea]", "w-1/2 bg-[#82aaff]", "w-5/6 bg-white/40", "w-2/3 bg-[#7fdbca]"].map((c, k) => (
                      <div key={k} className={`mb-1.5 h-1.5 rounded-full ${c}`} />
                    ))}
                  </div>
                  <p.icon className="absolute right-4 top-4 h-9 w-9 text-white/90" />
                </div>
                <div className="p-5 sm:p-6">
                  <h3 className="text-lg font-bold text-[#0b1437]">{p.t}</h3>
                  <p className="mt-1.5 text-[15px] text-[#4a5578]">{p.d}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {p.tags.map((t) => (
                      <span key={t} className="rounded-lg bg-[#f3f6fc] px-2.5 py-1 text-xs font-semibold text-[#3a4466]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Careers

const ROLES = [
  { t: "AI / ML Engineer", s: ["Python", "ML", "Deep Learning"], icon: Icon.brain },
  { t: "Data Scientist", s: ["Statistics", "Pandas", "ML"], icon: Icon.database },
  { t: "Data Analyst", s: ["SQL", "Excel", "Power BI"], icon: Icon.bars },
  { t: "Generative AI Developer", s: ["LLMs", "RAG", "Agents"], icon: Icon.sparkle },
  { t: "Full-Stack Developer", s: ["React", "Node.js", "APIs"], icon: Icon.layers },
  { t: "Cloud / DevOps Engineer", s: ["AWS", "Docker", "CI/CD"], icon: Icon.cloud },
];

export function CareersSection() {
  return (
    <section id="careers" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <div className="overflow-hidden rounded-[28px] bg-[#0b1437] px-5 py-9 sm:rounded-[36px] sm:py-14 sm:px-12">
        <div className="pointer-events-none relative">
          <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-[#1a7cf5] opacity-30 blur-3xl" />
          <div className="absolute -bottom-40 -left-16 h-72 w-72 rounded-full bg-[#22c3ff] opacity-20 blur-3xl" />
        </div>
        <Reveal className="relative mx-auto max-w-3xl text-center">
          <Eyebrow light>Career outcomes</Eyebrow>
          <h2 className="mt-4 text-[27px] font-extrabold leading-[1.12] tracking-[-0.02em] text-white sm:text-[42px]">Become what companies are looking for</h2>
          <p className="mt-3 text-[16px] text-[#b8c3e6] sm:text-lg">Choose a role, follow the roadmap and build the skills for it, step by step.</p>
        </Reveal>
        <div className="m-rail relative mt-6 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {ROLES.map((r, i) => (
            <Reveal key={r.t} delay={(i % 3) * 90}>
              <Link href="#courses" className="group flex h-full items-start gap-4 rounded-[22px] bg-white/[0.06] p-5 ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-white/[0.1]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1a7cf5] to-[#22c3ff] text-white shadow-lg">
                  <r.icon className="h-6 w-6" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">{r.t}</h3>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {r.s.map((s) => (
                      <span key={s} className="rounded-md bg-white/10 px-2 py-0.5 text-xs font-medium text-[#cfe0ff]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Who it's for / community

const WHO = [
  { e: "🎓", t: "College Students", d: "Learn beyond your syllabus and build a portfolio before placements." },
  { e: "🚀", t: "Freshers", d: "Get job-ready with trending skills, projects and interview prep." },
  { e: "💼", t: "Working Professionals", d: "Upskill or switch to AI, data or cloud roles at your own pace." },
  { e: "🌱", t: "Complete Beginners", d: "Never coded before? Start from zero with simple lessons." },
];

export function CommunitySection() {
  return (
    <section id="community" className="scroll-mt-24 bg-white py-10 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <Heading eyebrow="Made for you" title="Wherever you start, we take you forward" />
        <div className="m-rail mt-6 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {WHO.map((w, i) => (
            <Reveal key={w.t} delay={i * 90}>
              <div className="h-full rounded-[22px] bg-gradient-to-b from-[#f3f8ff] to-white p-5 text-center sm:p-6 ring-1 ring-[#e7edf8]">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl shadow-[0_10px_24px_-14px_rgba(22,90,200,0.6)]">{w.e}</div>
                <h3 className="mt-4 text-lg font-bold text-[#0b1437]">{w.t}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#4a5578]">{w.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-4 sm:mt-8">
          <div className="flex flex-col items-center justify-between gap-5 rounded-[24px] bg-gradient-to-r from-[#e8f1ff] to-[#f3f8ff] p-5 sm:p-7 ring-1 ring-[#d4e5ff] md:flex-row">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#1a7cf5] text-white">
                <Icon.users className="h-7 w-7" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-[#0b1437]">Join the Lernvo community</h3>
                <p className="text-[15px] text-[#4a5578]">Learn together, share projects, join challenges and grow with peers.</p>
              </div>
            </div>
            <Link href="/login" className="shrink-0 rounded-xl bg-[#1a7cf5] text-center max-md:w-full px-6 py-3 font-semibold text-white shadow-[0_10px_24px_-10px_rgba(22,115,255,0.9)] transition hover:bg-[#0b66e0]">
              Join free
            </Link>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Business & colleges

export function BusinessSection() {
  return (
    <section id="business" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <div className="m-rail grid gap-6 lg:grid-cols-2">
        {[
          {
            icon: Icon.cap,
            eb: "For Colleges",
            t: "Make your students industry-ready",
            d: "Partner with Lernvo AI to add trending-skill programs, hands-on labs and placement preparation to your campus.",
            pts: ["Skill programs on campus", "Student progress reports", "Placement readiness"],
          },
          {
            icon: Icon.building,
            eb: "For Companies",
            t: "Train and hire job-ready talent",
            d: "Upskill your teams in AI, data and cloud, or hire freshers who have already built real projects.",
            pts: ["Custom training paths", "AI-assisted assessments", "Hire from our talent pool"],
          },
        ].map((b, i) => (
          <Reveal key={b.eb} delay={i * 120}>
            <div className={`h-full ${card} p-5 sm:p-8`}>
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8f1ff] text-[#1a7cf5]">
                <b.icon className="h-7 w-7" />
              </span>
              <div className="mt-5 text-sm font-bold uppercase tracking-[0.14em] text-[#1a7cf5]">{b.eb}</div>
              <h3 className="mt-1 text-2xl font-extrabold text-[#0b1437]">{b.t}</h3>
              <p className="mt-2 text-[16px] leading-relaxed text-[#4a5578]">{b.d}</p>
              <ul className="mt-5 space-y-2.5">
                {b.pts.map((p) => (
                  <li key={p} className="flex items-center gap-2.5 text-[15px] font-medium text-[#0b1437]">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#e9f9ef]">
                      <Icon.check className="h-3 w-3 text-[#16a34a]" />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link href={`mailto:hello@lernvoai.com?subject=${encodeURIComponent(b.eb + " partnership with Lernvo AI")}`} className="mt-7 inline-flex items-center gap-2 rounded-xl border-2 border-[#1a7cf5] px-5 py-2.5 font-semibold text-[#1a7cf5] transition hover:bg-[#e8f1ff]">
                Partner with us <Icon.arrow className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Roadmap

const NEXT = [
  ["Live classes", Icon.video],
  ["1:1 mentorship", Icon.users],
  ["Mock interviews", Icon.chat],
  ["Hackathons & challenges", Icon.award],
  ["Internship & job board", Icon.briefcase],
  ["Native mobile apps", Icon.phone],
] as const;

export function RoadmapSection() {
  return (
    <section className="scroll-mt-24 bg-white py-10 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <Heading eyebrow="Coming soon" title="We're just getting started" sub="Lernvo AI keeps growing. Here's what we're building next for you." />
        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-12 sm:gap-4 lg:grid-cols-3">
          {NEXT.map(([t, I], i) => (
            <Reveal key={t} delay={(i % 3) * 80}>
              <div className="flex h-full items-center gap-2.5 rounded-[20px] border border-dashed border-[#c8dafa] bg-[#f7faff] p-3 sm:gap-4 sm:p-5">
                <span className="flex h-9 w-9 shrink-0 items-center sm:h-11 sm:w-11 justify-center rounded-xl bg-white text-[#1a7cf5] shadow-sm ring-1 ring-[#e7edf8]">
                  <I className="h-5 w-5" />
                </span>
                <span className="flex-1 text-[14.5px] font-semibold leading-tight text-[#0b1437] sm:text-base">{t}</span>
                <span className="rounded-full bg-[#fff4e5] px-2.5 py-1 text-[12px] font-bold max-sm:hidden uppercase tracking-wider text-[#d97706]">Soon</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- FAQ

const FAQ = [
  ["What is Lernvo AI?", "Lernvo AI is an edtech platform that fills the gap between college and corporate. We teach trending skills like programming, AI, machine learning and data science through lessons, an AI tutor and real projects."],
  ["Do I need any coding experience?", "No. Our beginner paths start from zero and the AI tutor explains everything in simple language."],
  ["Who can join?", "College students, freshers, working professionals and anyone who wants to learn in-demand tech skills."],
  ["Will I build real projects?", "Yes. Every program includes hands-on projects that you deploy and add to your portfolio."],
  ["Will I get a certificate?", "Yes. You receive a certificate when you complete a program and its projects."],
  ["Can I learn on my phone?", "Yes. Lernvo AI works on any device and can be installed on your phone like an app, even offline."],
];

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto max-w-[900px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <Heading eyebrow="FAQ" title="Questions? We've got answers" />
      <div className="mt-6 space-y-2.5 sm:mt-10 sm:space-y-3">
        {FAQ.map(([q, a]) => (
          <details key={q} className={`group ${card} px-4 py-4 sm:px-6 sm:py-5 [&_summary::-webkit-details-marker]:hidden`}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-bold sm:text-[17px] text-[#0b1437]">
              {q}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f1ff] text-[#1a7cf5] transition group-open:rotate-45">
                <Icon.plus className="h-4 w-4" />
              </span>
            </summary>
            <p className="mt-3 text-[15.5px] leading-relaxed text-[#4a5578]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- CTA + footer

export function CtaSection() {
  return (
    <section id="contact" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 pb-10 sm:px-10 sm:pb-20">
      <Reveal>
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1a7cf5] via-[#1466e0] to-[#0b3fa8] px-5 py-9 sm:rounded-[36px] text-center text-white sm:px-12 sm:py-16">
          <div className="hp-dots-light absolute inset-0 opacity-25" />
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -right-10 h-72 w-72 rounded-full bg-[#22c3ff]/30 blur-3xl" />
          <div className="relative">
            <Image src="/logo.png" alt="Lernvo AI" width={512} height={512} className="hp-float mx-auto h-16 w-16 sm:h-24 sm:w-24 rounded-full shadow-2xl ring-4 ring-white/30" />
            <h2 className="mx-auto mt-4 max-w-3xl sm:mt-6 text-[27px] font-extrabold leading-[1.12] tracking-[-0.02em] sm:text-[46px]">
              Your career starts with one skill. Start today.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-blue-100">Join Lernvo AI and learn the technologies that get you hired.</p>
            <div className="mt-6 flex flex-col justify-center sm:mt-8 gap-3 sm:flex-row">
              <Link href="/login" className="hp-shine inline-flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-3.5 text-[17px] sm:py-4 font-bold text-[#0b4fc4] shadow-xl transition hover:bg-blue-50">
                Start Learning Free <Icon.arrow className="h-5 w-5" />
              </Link>
              <Link href="#courses" className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-white/50 px-8 py-3.5 text-[17px] sm:py-4 font-bold transition hover:bg-white/10">
                Explore Programs
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function Footer() {
  const cols: [string, [string, string][]][] = [
    ["Programs", [["Programming", "#courses"], ["AI & Machine Learning", "#courses"], ["Data Science", "#courses"], ["Generative AI", "#courses"], ["Full-Stack", "#courses"]]],
    ["Platform", [["AI Tutor", "#ai-tutor"], ["Projects", "#projects"], ["Careers", "#careers"], ["Arcade", "/play"], ["Dashboard", "/dashboard"]]],
    ["Company", [["About us", "#about"], ["For Colleges", "#business"], ["For Business", "#business"], ["Community", "#community"], ["FAQ", "#faq"]]],
  ];
  return (
    <footer className="border-t border-[#e7edf8] bg-white pb-24 lg:pb-0">
      <div className="mx-auto grid max-w-[1280px] grid-cols-2 gap-x-6 gap-y-7 px-5 py-9 sm:gap-10 sm:px-10 sm:py-14 md:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="max-md:col-span-2">
          <Logo size="sm" />
          <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-[#4a5578]">
            Learn All Development with AI. We fill the gap between college and corporate with trending, job-ready skills.
          </p>
          <p className="mt-4 text-[15px] font-semibold text-[#1a7cf5]">lernvoai.com</p>
        </div>
        {cols.map(([h, links]) => (
          <div key={h}>
            <h4 className="text-[15px] font-bold text-[#0b1437]">{h}</h4>
            <ul className="mt-2 sm:mt-3">
              {links.map(([l, href]) => (
                <li key={l}>
                  <Link href={href} className="block py-1.5 text-[15px] text-[#4a5578] transition hover:text-[#1a7cf5]">
                    {l}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-[#eef2f9]">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-2 px-5 py-5 text-sm text-[#5f6a8c] sm:flex-row sm:px-10">
          <span>© 2026 Lernvo AI. All rights reserved.</span>
          <span>Learn · Build · Launch</span>
        </div>
      </div>
    </footer>
  );
}
