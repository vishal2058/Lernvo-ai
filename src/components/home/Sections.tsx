import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";
import { Icon } from "./Icons";

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold uppercase tracking-[0.14em] ${
        light ? "bg-white/15 text-white ring-1 ring-white/25" : "bg-[#e8f1ff] text-[#1a7cf5] ring-1 ring-[#d4e5ff]"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${light ? "bg-white" : "bg-[#1a7cf5]"}`} />
      {children}
    </span>
  );
}

function Heading({ eyebrow, title, sub, center = true }: { eyebrow: string; title: React.ReactNode; sub?: string; center?: boolean }) {
  return (
    <Reveal className={center ? "mx-auto max-w-3xl text-center" : "max-w-2xl"}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="mt-3 text-[27px] sm:mt-4 font-extrabold leading-[1.12] tracking-[-0.02em] text-[#0b1437] sm:text-[42px]">{title}</h2>
      {sub && <p className="mt-2.5 text-[16px] leading-normal text-[#4a5578] sm:mt-4 sm:text-lg sm:leading-relaxed">{sub}</p>}
    </Reveal>
  );
}

const card = "rounded-[24px] bg-white ring-1 ring-[#e7edf8] shadow-[0_18px_40px_-28px_rgba(22,90,200,0.45)]";

// ---------------------------------------------------------------- Tech marquee

const TECH = ["Python", "Java", "C++", "JavaScript", "React", "Next.js", "Node.js", "SQL", "MongoDB", "Pandas", "NumPy", "Power BI", "Scikit-learn", "TensorFlow", "PyTorch", "LangChain", "OpenAI APIs", "Docker", "AWS", "Git & GitHub", "Linux", "Figma"];

export function TechMarquee() {
  return (
    <section className="py-6 sm:py-10">
      <p className="px-5 text-center text-xs font-semibold uppercase tracking-[0.14em] text-[#6b7699] sm:text-sm sm:tracking-[0.18em]">Learn the tools companies hire for</p>
      <div className="hp-marquee-mask relative mt-5 overflow-hidden">
        <div className="hp-marquee flex w-max gap-3">
          {[...TECH, ...TECH].map((t, i) => (
            <span key={i} className="whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-[15px] font-semibold text-[#0b1437] ring-1 ring-[#e3eaf7] shadow-[0_6px_16px_-12px_rgba(22,90,200,0.5)]">
              {t}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- The gap

const COLLEGE = ["Theory-heavy syllabus", "Old tools and outdated tech", "Very little hands-on coding", "No real projects or portfolio", "Little guidance for interviews"];
const CORPORATE = ["Hands-on, job-ready skills", "Latest stack: AI, cloud, data", "Problem solving every day", "Real projects on GitHub", "Confidence in interviews"];

export function GapSection() {
  return (
    <section id="about" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <Heading
        eyebrow="Why Lernvo AI"
        title={
          <>
            We fill the gap between <span className="text-[#1a7cf5]">college</span> and{" "}
            <span className="text-[#1a7cf5]">corporate</span>
          </>
        }
        sub="Colleges give you a degree. Companies want skills. Lernvo AI is the bridge: we train you in the trending technologies the industry uses today, so you walk into your first job ready from day one."
      />
      <div className="m-rail mt-6 grid items-stretch gap-6 sm:mt-14 lg:grid-cols-[1fr_auto_1fr]">
        <Reveal className={`${card} p-5 sm:p-7`}>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff1f1] text-[#e5484d]">
              <Icon.cap className="h-7 w-7" />
            </span>
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-[#e5484d]">What college gives</div>
              <div className="text-xl font-bold text-[#0b1437]">A degree</div>
            </div>
          </div>
          <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3.5">
            {COLLEGE.map((t) => (
              <li key={t} className="flex items-center gap-3 text-[16px] text-[#3a4466]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#fff1f1]">
                  <Icon.x className="h-3.5 w-3.5 text-[#e5484d]" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120} className="flex flex-col items-center justify-center gap-3 py-2 max-sm:hidden!">
          <div className="hidden h-16 w-px bg-gradient-to-b from-transparent to-[#1a7cf5] lg:block" />
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-gradient-to-br from-[#1a7cf5] to-[#0b4fc4] shadow-[0_20px_40px_-14px_rgba(22,115,255,0.8)]">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#1a7cf5]/20" />
            <Image src="/logo-mark.png" alt="" width={84} height={52} className="h-11 w-auto brightness-0 invert" />
          </div>
          <div className="text-center">
            <div className="text-lg font-extrabold text-[#0b1437]">Lernvo AI</div>
            <div className="text-sm font-medium text-[#1a7cf5]">The bridge</div>
          </div>
          <div className="hidden h-16 w-px bg-gradient-to-b from-[#1a7cf5] to-transparent lg:block" />
        </Reveal>

        <Reveal delay={240} className={`${card} p-5 sm:p-7`}>
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f9ef] text-[#16a34a]">
              <Icon.briefcase className="h-7 w-7" />
            </span>
            <div>
              <div className="text-sm font-semibold uppercase tracking-wider text-[#16a34a]">What companies want</div>
              <div className="text-xl font-bold text-[#0b1437]">Real skills</div>
            </div>
          </div>
          <ul className="mt-4 space-y-2.5 sm:mt-6 sm:space-y-3.5">
            {CORPORATE.map((t) => (
              <li key={t} className="flex items-center gap-3 text-[16px] text-[#3a4466]">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e9f9ef]">
                  <Icon.check className="h-3.5 w-3.5 text-[#16a34a]" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Trending skills

const TRACK_IDS = ["programming", "ai", "ml", "data", "genai", "dl", "fullstack", "cloud", "cyber"];

const TRACKS = [
  { t: "Programming", d: "Python, Java, C++ and JavaScript from zero to confident problem solver.", tags: ["Python", "Java", "DSA"], icon: Icon.code, c: "#3d5cf0", bg: "#eef2ff" },
  { t: "Artificial Intelligence", d: "How AI works, prompt engineering and building AI-powered apps.", tags: ["AI Basics", "Prompting", "AI Apps"], icon: Icon.sparkle, c: "#7c3aed", bg: "#f3edff", hot: true },
  { t: "Machine Learning", d: "Regression, classification, clustering and model deployment with real datasets.", tags: ["Scikit-learn", "Models", "MLOps"], icon: Icon.brain, c: "#6a5af9", bg: "#eef0ff", hot: true },
  { t: "Data Science & Analytics", d: "Clean, analyse and visualise data. Tell stories with numbers.", tags: ["Pandas", "SQL", "Power BI"], icon: Icon.bars, c: "#0e9f6e", bg: "#e8f8f1", hot: true },
  { t: "Generative AI & LLMs", d: "Build chatbots, RAG apps and AI agents with LLMs and vector databases.", tags: ["LLMs", "RAG", "Agents"], icon: Icon.bolt, c: "#d946ef", bg: "#fcefff", hot: true },
  { t: "Deep Learning", d: "Neural networks, computer vision and NLP with PyTorch and TensorFlow.", tags: ["PyTorch", "CNN", "NLP"], icon: Icon.target, c: "#2563eb", bg: "#ebf2ff" },
  { t: "Full-Stack Development", d: "Frontend to backend: React, Next.js, Node.js, APIs and databases.", tags: ["React", "Node.js", "MongoDB"], icon: Icon.layers, c: "#12a66e", bg: "#eaf7f1" },
  { t: "Cloud & DevOps", d: "Linux, Git, Docker, CI/CD and AWS. Deploy and scale what you build.", tags: ["AWS", "Docker", "CI/CD"], icon: Icon.cloud, c: "#2f7fea", bg: "#e8f2fd" },
  { t: "Cybersecurity", d: "Networks, web security and ethical hacking fundamentals.", tags: ["Networks", "OWASP", "Security"], icon: Icon.shield, c: "#e5374f", bg: "#fdeef1" },
];

export function SkillsSection() {
  return (
    <section id="programs" className="scroll-mt-24 bg-white py-10 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <Heading
          eyebrow="Trending skills"
          title="Learn what the industry is hiring for"
          sub="Career-focused programs in the newest, most in-demand technologies, designed with real job roles in mind."
        />
        <div className="m-rail mt-6 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3">
          {TRACKS.map((k, i) => (
            <Reveal key={k.t} delay={(i % 3) * 90}>
              <Link id={`track-${TRACK_IDS[i]}`} href="#courses" className={`hp-target group flex h-full flex-col ${card} p-5 sm:p-6 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-28px_rgba(22,90,200,0.6)]`}>
                <div className="flex items-start justify-between">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl transition group-hover:scale-110" style={{ background: k.bg, color: k.c }}>
                    <k.icon className="h-7 w-7" />
                  </span>
                  {k.hot && (
                    <span className="rounded-full bg-gradient-to-r from-[#ff7a18] to-[#ff3d6e] px-2.5 py-1 text-[12px] font-bold uppercase tracking-wider text-white">
                      🔥 Trending
                    </span>
                  )}
                </div>
                <h3 className="mt-5 text-xl font-bold text-[#0b1437]">{k.t}</h3>
                <p className="mt-2 flex-1 text-[15px] leading-relaxed text-[#4a5578]">{k.d}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {k.tags.map((t) => (
                    <span key={t} className="rounded-lg bg-[#f3f6fc] px-2.5 py-1 text-xs font-semibold text-[#3a4466]">
                      {t}
                    </span>
                  ))}
                </div>
                <span className="mt-5 flex items-center gap-1.5 text-sm font-bold text-[#1a7cf5]">
                  See the courses <Icon.arrow className="h-4 w-4 transition group-hover:translate-x-1" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------- Journey

const JOURNEY = [
  { t: "Learn", d: "Short video lessons, notes and quizzes in simple language.", icon: Icon.video },
  { t: "Practise", d: "Code in the browser with instant feedback and hints.", icon: Icon.terminal },
  { t: "Build", d: "Create real projects that solve real problems.", icon: Icon.layers },
  { t: "Get Certified", d: "Earn certificates that prove your skills.", icon: Icon.award },
  { t: "Get Hired", d: "Portfolio, resume and interview prep for your first job.", icon: Icon.briefcase },
];

export function JourneySection() {
  return (
    <section id="how" className="mx-auto max-w-[1280px] scroll-mt-24 px-5 py-10 sm:py-20 sm:px-10">
      <Heading eyebrow="Your journey" title="From campus to career in 5 steps" sub="A clear path that takes you from your first line of code to your first job offer." />
      <Reveal className="relative mt-6 sm:mt-14">
        <div className="hp-line absolute left-[10%] right-[10%] top-9 hidden h-[3px] rounded-full bg-gradient-to-r from-[#bfd9ff] via-[#1a7cf5] to-[#bfd9ff] lg:block" />
        <div className="m-rail m-rail-sm grid gap-6 sm:grid-cols-2 lg:grid-cols-5">
          {JOURNEY.map((s, i) => (
            <Reveal key={s.t} delay={i * 110} className="relative text-center">
              <div className="relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-[22px] bg-gradient-to-br from-[#1a7cf5] to-[#0b4fc4] text-white shadow-[0_16px_30px_-12px_rgba(22,115,255,0.8)] ring-8 ring-[#f7faff]">
                <s.icon className="h-8 w-8" />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white text-xs font-extrabold text-[#1a7cf5] shadow ring-1 ring-[#e3eaf7]">{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-bold text-[#0b1437]">{s.t}</h3>
              <p className="mx-auto mt-1.5 max-w-[220px] text-[15px] leading-relaxed text-[#4a5578]">{s.d}</p>
            </Reveal>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

// ---------------------------------------------------------------- Features

const FEATURES = [
  { t: "AI Tutor 24×7", d: "Ask doubts any time and get simple explanations, examples and hints.", icon: Icon.chat, c: "#1a7cf5" },
  { t: "Video Lessons", d: "Bite-sized lessons with notes, key points and code examples.", icon: Icon.video, c: "#7c3aed" },
  { t: "Code Playground", d: "Write and run code in the browser. No setup needed.", icon: Icon.terminal, c: "#0e9f6e" },
  { t: "Real Projects", d: "Industry-style projects you can deploy and show recruiters.", icon: Icon.rocket, c: "#f5841f" },
  { t: "Quizzes & Tests", d: "Practice questions and assessments after every module.", icon: Icon.clipboard, c: "#e5374f" },
  { t: "Certificates", d: "Shareable certificates when you complete a program.", icon: Icon.award, c: "#d97706" },
  { t: "Progress Insights", d: "Streaks, XP, skill radar and weekly reports keep you on track.", icon: Icon.bars, c: "#2563eb" },
  { t: "Career Support", d: "Resume reviews, mock interviews and job-ready guidance.", icon: Icon.briefcase, c: "#0891b2" },
  { t: "Community", d: "Learn with peers, share projects and grow together.", icon: Icon.users, c: "#9333ea" },
  { t: "Learning Roadmaps", d: "Step-by-step paths so you always know what to learn next.", icon: Icon.target, c: "#16a34a" },
  { t: "Works Offline", d: "Install Lernvo as an app on your phone. It works offline too.", icon: Icon.wifiOff, c: "#475569" },
  { t: "Lernvo Arcade", d: "Fun mini-games like AR Drone Sniper for a quick break.", icon: Icon.gamepad, c: "#db2777" },
];

export function FeaturesSection() {
  return (
    <section id="features" className="scroll-mt-24 bg-white py-10 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-10">
        <Heading eyebrow="Platform features" title="Everything you need to become job-ready" sub="One platform for learning, practice, projects and career growth." />
        <div className="m-rail m-rail-2 mt-6 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f, i) => (
            <Reveal key={f.t} delay={(i % 4) * 80}>
              <div className="group h-full rounded-[22px] bg-[#f7faff] p-4 ring-1 sm:p-6 ring-[#e7edf8] transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-[0_24px_44px_-28px_rgba(22,90,200,0.55)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-sm ring-1 ring-[#e7edf8]" style={{ color: f.c }}>
                  <f.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-[17px] font-bold text-[#0b1437]">{f.t}</h3>
                <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#4a5578]">{f.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export { card, Heading };
