import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import SiteHeader from "@/components/home/SiteHeader";
import CategoryRail from "@/components/home/CategoryRail";
import { CATS } from "@/components/home/categories";
import { Ring } from "@/components/home/Art";
import { Icon } from "@/components/home/Icons";
import BreakSection from "@/components/home/BreakSection";
import CoursesSection from "@/components/home/CoursesSection";
import ScrollFx from "@/components/home/ScrollFx";
import JsonLd from "@/components/JsonLd";
import { courseList, faqPage, organization, website } from "@/lib/schema";
import { FeaturesSection, GapSection, JourneySection, SkillsSection, TechMarquee } from "@/components/home/Sections";
import {
  BusinessSection,
  CareersSection,
  CommunitySection,
  CtaSection,
  FAQ,
  FaqSection,
  Footer,
  ProjectsSection,
  RoadmapSection,
  TutorSection,
} from "@/components/home/Sections2";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const viewport: Viewport = { themeColor: "#f7faff" };

const PILLARS = [
  { label: "Learn", icon: <Icon.bolt className="h-6 w-6 text-[#f7b500]" /> },
  { label: "Build", icon: <Icon.code className="h-6 w-6 text-[#8b5cf6]" /> },
  { label: "Launch", icon: <Icon.rocket className="h-6 w-6 text-[#1a7cf5]" /> },
  { label: "Grow", icon: <Icon.bars className="h-6 w-6 text-[#7c4dff]" /> },
];

function Chip({ icon, title, sub, className = "" }: { icon: React.ReactNode; title: string; sub: string; className?: string }) {
  return (
    <div
      className={`hp-pop-float absolute flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-2.5 shadow-[0_12px_30px_-12px_rgba(22,90,200,0.35)] ring-1 ring-slate-100 ${className}`}
    >
      {icon}
      <span className="leading-tight">
        <span className="block text-[17px] font-bold text-[#0b1437]">{title}</span>
        <span className="block text-[14px] text-[#0b1437]/80">{sub}</span>
      </span>
      <span className="absolute -bottom-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white" />
    </div>
  );
}

export default function Home() {
  return (
    <div id="top" className="hp relative flex min-h-dvh flex-1 flex-col overflow-x-clip bg-[#f7faff] text-[#0b1437]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="hp-topwash absolute inset-x-0 top-0 h-[760px] bg-gradient-to-b from-white to-[#f7faff]" />
        <div className="hp-blob-a absolute right-[-10%] top-[40px] h-[620px] w-[70%] rounded-full bg-[#dbeafd] opacity-60 blur-3xl" />
        <div className="hp-blob-b absolute -left-40 top-[300px] h-[420px] w-[420px] rounded-full bg-[#e3edff] opacity-70 blur-3xl" />
      </div>

      <JsonLd data={{ "@context": "https://schema.org", "@graph": [organization, website, courseList(), faqPage(FAQ)] }} />
      <ScrollFx />
      <SiteHeader />
      <svg aria-hidden="true" viewBox="0 0 1440 320" preserveAspectRatio="none" className="hp-wave-fade pointer-events-none absolute inset-x-0 top-[470px] hidden h-[320px] w-full lg:block">
        <path d="M0 210C240 120 420 260 720 200s520-170 720-90v210H0z" fill="#e3effd" opacity="0.55" />
        <path d="M0 250c260-70 470 60 760 10s480-120 680-60v120H0z" fill="#d6e8fc" opacity="0.45" />
      </svg>

      {/* ======================= DESKTOP ======================= */}
      <main className="relative z-10 mx-auto hidden w-full max-w-[1280px] px-10 pb-10 lg:block">
        {/* Hero */}
        <section className="relative h-[610px]">
          <div className="hp-slide-in absolute right-[-24px] top-[96px] w-[56%] xl:right-[-40px] xl:top-[78px] xl:w-[63%]">
            <div className="absolute -inset-x-10 -top-6 bottom-0 rounded-[50%] bg-[#d6e8fb] opacity-50 blur-2xl" />
            <Image
              src="/home/hero-people.webp"
              alt="Students and professionals learning together on Lernvo AI"
              width={1380}
              height={672}
              priority
              className="hp-fade-edges relative w-full"
            />
          </div>
          <div className="hp-pop-float absolute bottom-[90px] left-[41%] z-10 max-xl:hidden [animation-delay:1.15s,1.95s] flex items-center gap-3 rounded-2xl bg-white/95 px-4 py-3 shadow-[0_16px_34px_-14px_rgba(22,90,200,0.45)] ring-1 ring-slate-100">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#1a7cf5] to-[#0b4fc4] text-white">
              <Icon.briefcase className="h-5 w-5" />
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-medium text-[#4a5578]">From campus</span>
              <span className="block text-[15px] font-bold text-[#0b1437]">to corporate →</span>
            </span>
          </div>
          <Chip icon={<Icon.cap className="h-9 w-9 text-[#1a7cf5]" />} title="Student" sub="Build Skills" className="left-[50%] top-[12px] [animation-delay:0.7s,1.5s] xl:left-[46%]" />
          <Chip
            icon={<Icon.briefcase className="h-9 w-9 text-[#1a7cf5]" />}
            title="Professional"
            sub="Upskill & Grow"
            className="left-[64%] top-0 [animation-delay:0.85s,1.65s] max-xl:hidden"
          />
          <Chip
            icon={<Icon.sprout className="h-9 w-9 text-[#22a447]" />}
            title="Beginner"
            sub="Learn with Ease"
            className="right-[2%] top-[22px] [animation-delay:1s,1.8s]"
          />

          <div className="relative z-10 w-[45%] pt-6 xl:w-[46%]">
            <span className="hp-rise inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[16px] font-medium shadow-[0_6px_18px_-8px_rgba(22,90,200,0.35)] ring-1 ring-slate-100">
              <Icon.globe className="h-5 w-5 text-[#1a7cf5]" /> Global Tech Learning Platform
            </span>
            <h1 className="mt-6 text-[44px] font-extrabold leading-[1.08] tracking-[-0.02em] xl:text-[56px]">
              <span className="hp-rise block [animation-delay:0.1s]">Learn. Build. Launch</span>
              <span className="hp-rise block [animation-delay:0.22s]">Real Products.</span>
              <span className="hp-rise block [animation-delay:0.34s]">
                <span className="hp-shimmer">With AI.</span>
              </span>
            </h1>
            <p className="hp-rise mt-6 max-w-[470px] text-[17px] [animation-delay:0.46s] xl:text-[19px] leading-[1.5] text-[#1c2445]">
              The bridge from college to corporate. Learn programming, AI, machine learning and data science by building
              real projects — with a personal AI tutor by your side.
            </p>
            <div className="hp-rise mt-7 flex gap-4 [animation-delay:0.58s] xl:gap-5">
              <Link
                href="/login"
                className="hp-shine hp-glow group inline-flex items-center gap-2 rounded-xl bg-[#1a7cf5] px-6 py-3.5 text-[17px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-[#0b66e0] xl:px-7 xl:text-[18px]"
              >
                Start Learning <Icon.arrow className="h-5 w-5 transition group-hover:translate-x-1" />
              </Link>
              <Link
                href="#courses"
                className="inline-flex items-center gap-2.5 rounded-xl border-2 border-[#1a7cf5]/70 bg-white px-6 py-3 text-[17px] font-semibold text-[#0b1437] transition hover:-translate-y-0.5 hover:border-[#1a7cf5] hover:text-[#1a7cf5] xl:px-7 xl:text-[18px]"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                  <path d="M7 4.5v15l12-7.5z" />
                </svg>
                Explore Courses
              </Link>
            </div>
            <div className="hp-rise mt-8 flex items-center gap-6 [animation-delay:0.7s] xl:gap-8">
              {PILLARS.map((p) => (
                <span key={p.label} className="group flex cursor-default items-center gap-2 text-[17px] font-medium xl:text-[19px]">
                  {p.icon}
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="relative z-10 -mt-2">
          <CategoryRail />
        </section>

        <section className="hp-rise relative z-10 mt-6 grid grid-cols-3 gap-5 [animation-delay:0.9s]">
          <div className="hp-tile relative flex h-[178px] overflow-hidden rounded-[24px] bg-gradient-to-br from-[#dfe8fd] to-[#eef3ff] shadow-[0_14px_34px_-22px_rgba(22,90,200,0.5)]">
            <Image src="/home/robot.webp" alt="Lernvo AI Tutor robot" width={360} height={444} className="hp-fade-soft hp-float h-[178px] w-auto self-end" />
            <div className="flex-1 py-5 pl-2 pr-5">
              <h3 className="flex items-center gap-2 text-[22px] font-bold">
                <Icon.sparkle className="h-5 w-5 text-[#0b1437]" /> AI Tutor
              </h3>
              <p className="mt-1 text-[15px] leading-snug text-[#1c2445]">Your personal learning buddy. Ask, learn, practise and build with AI.</p>
              <Link
                href="#ai-tutor"
                className="hp-shine mt-3 inline-flex items-center gap-2 rounded-xl bg-[#1a7cf5] px-5 py-2 text-[16px] font-semibold text-white shadow-[0_8px_18px_-8px_rgba(22,115,255,0.9)] transition hover:bg-[#0b66e0]"
              >
                Ask AI Tutor <Icon.arrow className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <Link href="/dashboard" className="hp-tile block h-[178px] rounded-[24px] bg-white p-5 shadow-[0_14px_34px_-22px_rgba(22,90,200,0.5)] ring-1 ring-slate-100">
            <h3 className="text-[22px] font-bold">My Learning Progress</h3>
            <div className="mt-2 flex items-center gap-6">
              <Ring value={72} size={92} />
              <div className="flex-1">
                <div className="text-[18px] font-bold">AI Product Builder</div>
                <div className="text-[15px] text-[#1c2445]">Module 8 of 11</div>
                <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#e6eefc]">
                  <div className="hp-bar h-full w-[72%] rounded-full bg-[#1a7cf5]" />
                </div>
              </div>
            </div>
          </Link>

          <div className="hp-tile relative h-[178px] overflow-hidden rounded-[24px] bg-white p-5 shadow-[0_14px_34px_-22px_rgba(22,90,200,0.5)] ring-1 ring-slate-100">
            <h3 className="text-[22px] font-bold">Build Real Projects</h3>
            <p className="mt-1 max-w-[58%] text-[15px] leading-snug text-[#1c2445]">Turn your learning into live, real-world products.</p>
            <Link
              href="#projects"
              className="mt-3 inline-flex items-center gap-2 rounded-xl border-2 border-[#1a7cf5] px-4 py-1.5 text-[16px] font-semibold text-[#1a7cf5] transition hover:bg-blue-50"
            >
              Explore Projects <Icon.arrow className="h-4 w-4" />
            </Link>
            <Image src="/home/laptop.webp" alt="" width={504} height={354} className="hp-fade-soft hp-float absolute bottom-2 right-1 w-[42%]" />
          </div>
        </section>
      </main>

      {/* ======================= MOBILE ======================= */}
      <main className="relative z-10 mx-auto w-full max-w-md pb-4 md:max-w-3xl lg:hidden">
        <section className="px-5 pt-2 md:px-8 md:pt-6">
          <span className="hp-rise inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-[14px] font-medium shadow-[0_6px_18px_-8px_rgba(22,90,200,0.35)] ring-1 ring-slate-100">
            <Icon.globe className="h-[18px] w-[18px] text-[#1a7cf5]" /> Global Tech Learning Platform
          </span>
          <h1 className="mt-4 text-[34px] font-extrabold leading-[1.06] tracking-[-0.025em] min-[400px]:text-[36px] md:text-[54px]">
            <span className="hp-rise block [animation-delay:0.1s]">Learn. Build. Launch</span>
            <span className="hp-rise block [animation-delay:0.22s]">Real Products.</span>
            <span className="hp-rise relative inline-block [animation-delay:0.34s]">
              <span className="hp-shimmer">With AI.</span>
              <svg viewBox="0 0 120 12" className="hp-draw absolute -bottom-2 right-1 w-[62%]" fill="none" aria-hidden="true">
                <path d="M3 9C35 2 80 1 117 6" stroke="#1a7cf5" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="hp-rise mt-4 text-[16px] leading-[1.45] text-[#1c2445] [animation-delay:0.46s] md:max-w-xl md:text-[18px]">
            A practical, project-based platform to learn programming, development, cloud and AI — for everyone, from
            beginners to professionals.
          </p>
          <div className="hp-rise mt-5 grid grid-cols-2 gap-3 [animation-delay:0.58s] md:max-w-lg">
            <Link
              href="/login"
              className="hp-shine hp-glow flex items-center justify-center gap-2 rounded-2xl bg-[#1a7cf5] py-3.5 text-[16px] font-semibold text-white active:scale-95"
            >
              Start Learning <Icon.arrow className="h-5 w-5" />
            </Link>
            <Link
              href="#courses"
              className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#1a7cf5]/70 bg-white py-3 text-[16px] font-semibold text-[#0b1437] active:scale-95"
            >
              <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
                <path d="M7 4.5v15l12-7.5z" />
              </svg>
              Explore Courses
            </Link>
          </div>
          <div className="hp-rise mt-5 flex items-center justify-between [animation-delay:0.7s] md:max-w-lg">
            {PILLARS.map((p, i) => (
              <span key={p.label} className="flex items-center gap-1.5 text-[16px] font-medium">
                {i > 0 && <span className="mr-2 h-6 w-px bg-slate-200 min-[400px]:mr-3" />}
                {p.icon}
                {p.label}
              </span>
            ))}
          </div>
        </section>

        <Image
          src="/home/mobile-people.webp"
          alt="Students and professionals learning together on Lernvo AI"
          width={1356}
          height={550}
          priority
          className="hp-slide-in mt-4 w-full"
        />

        <section className="-mt-2 grid grid-cols-3 gap-3 px-5 md:grid-cols-6 md:px-8">
          {CATS.map((c, i) => (
            <Link
              key={c.mobile}
              href={c.href}
              style={{ animationDelay: `${0.6 + i * 0.07}s` }}
              className={`hp-tile hp-rise flex h-[78px] flex-col items-center justify-center gap-1.5 rounded-2xl ${c.bg} shadow-[0_8px_18px_-12px_rgba(22,90,200,0.45)] ring-1 ring-white`}
            >
              <c.icon className={`h-8 w-8 ${c.color}`} />
              <span className="text-[13.5px] font-semibold">{c.mobile}</span>
            </Link>
          ))}
        </section>

        <div className="px-5 md:grid md:grid-cols-2 md:gap-5 md:px-8">
          <Link
            href="#ai-tutor"
            className="hp-tile hp-rise mt-4 flex items-center [animation-delay:1s] gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-[#e3ebfd] to-[#edf3ff] pr-4 shadow-[0_12px_28px_-18px_rgba(22,90,200,0.5)]"
          >
            <Image src="/home/mobile-robot.webp" alt="" width={420} height={330} className="hp-float h-[104px] w-auto self-end" />
            <span className="flex-1 py-3">
              <span className="flex items-center gap-2 text-[20px] font-bold">
                <Icon.sparkle className="h-5 w-5" /> AI Tutor
              </span>
              <span className="mt-1 block text-[14px] leading-snug text-[#1c2445]">
                Your personal learning buddy. Ask, learn, practise and build with AI.
              </span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-[#1a7cf5] shadow-md">
              <Icon.chevron className="h-5 w-5" />
            </span>
          </Link>

          <div className="hp-rise [animation-delay:1.1s]">
          <h2 className="mt-5 text-[21px] font-bold md:mt-4">My Learning Progress</h2>
          <Link
            href="/dashboard"
            className="hp-tile mt-2.5 flex items-center gap-5 rounded-2xl bg-white p-4 shadow-[0_12px_28px_-18px_rgba(22,90,200,0.5)] ring-1 ring-slate-100"
          >
            <Ring value={72} size={88} stroke={10} id="ring-grad-m" />
            <span className="flex-1">
              <span className="block text-[18px] font-bold">AI Product Builder</span>
              <span className="block text-[15px] text-[#1c2445]">Module 8 of 11</span>
              <span className="mt-3 block h-2.5 overflow-hidden rounded-full bg-[#e6eefc]">
                <span className="hp-bar block h-full w-[72%] rounded-full bg-[#1a7cf5]" />
              </span>
            </span>
          </Link>
          </div>
        </div>
      </main>

      <div className="relative z-10">
        <TechMarquee />
        <CoursesSection />
        <GapSection />
        <SkillsSection />
        <JourneySection />
        <BreakSection />
        <FeaturesSection />
        <TutorSection />
        <ProjectsSection />
        <CareersSection />
        <CommunitySection />
        <BusinessSection />
        <RoadmapSection />
        <FaqSection />
        <CtaSection />
        <Footer />
      </div>

      <nav
        aria-label="App"
        className="fixed inset-x-0 bottom-0 z-40 px-3 lg:hidden"
        style={{ paddingBottom: "max(10px, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto grid max-w-md grid-cols-5 gap-1 rounded-[22px] md:max-w-lg bg-white/95 p-1.5 shadow-[0_-4px_30px_-10px_rgba(11,20,55,0.25)] ring-1 ring-slate-100 backdrop-blur-xl">
          {(
            [
              ["Home", "/", Icon.home],
              ["Courses", "#courses", Icon.book],
              ["Projects", "#projects", Icon.layers],
              ["Progress", "/dashboard", Icon.bars],
              ["Profile", "/dashboard", Icon.user],
            ] as const
          ).map(([label, href, Ico], i) => (
            <Link
              key={label}
              href={href}
              className={`flex flex-col items-center gap-0.5 rounded-2xl py-2 text-[12.5px] font-medium transition active:scale-90 ${
                i === 0 ? "bg-[#1a7cf5] text-white shadow-[0_8px_18px_-8px_rgba(22,115,255,0.9)]" : "text-[#0b1437]"
              }`}
            >
              <Ico className="h-6 w-6" />
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
