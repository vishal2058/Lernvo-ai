import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PageShell, { CourseIcon } from "@/components/courses/PageShell";
import { Icon } from "@/components/home/Icons";
import { inGoogle, statusText, type Course } from "@/lib/courses";
import { isLessonCourse } from "@/lib/lesson-courses";
import { getContent, type CourseBody } from "@/lib/content";
import Rich from "@/components/Rich";
import { breadcrumbs, courseDescription as autoText, faqPage, OG_IMAGE, ORG_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export async function generateStaticParams() {
  const { COURSES } = await getContent();
  // Courses with lessons have their own pages, such as ../python
  return COURSES.filter((c) => !isLessonCourse(c.id)).map((c) => ({ id: c.id }));
}

const describe = (c: Course, body?: CourseBody) => body?.summary || autoText(c);

/** The player address for a YouTube link. */
function player(link: string) {
  const id = /(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/.exec(link)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : undefined;
}

function titleFor(c: Course) {
  const who = c.level === "Beginner" ? " for Beginners" : "";
  return `${c.name} Course Online – Learn ${c.name}${who} with AI Tutor`;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { courseById, courseBody } = await getContent();
  const { id } = await params;
  const c = courseById(id);
  if (!c) return {};
  const description = describe(c, courseBody(id));
  return {
    title: titleFor(c),
    description,
    keywords: [`${c.name} course`, `learn ${c.name}`, `${c.name} online course`, `${c.name} tutorial`, `${c.name} for beginners`, "Lernvo AI"],
    alternates: { canonical: `/courses/${c.id}` },
    // Back in Google by itself when the course is set to open in the admin panel.
    ...(inGoogle(c) ? {} : { robots: { index: false, follow: true } }),
    openGraph: { url: `/courses/${c.id}`, title: `${c.name} Course | Lernvo AI`, description, images: [OG_IMAGE] },
    twitter: { card: "summary_large_image", title: `${c.name} Course | Lernvo AI`, description, images: [OG_IMAGE.url] },
  };
}

function faqsFor(c: Course): string[][] {
  return [
    [
      `Is the ${c.name} course good for beginners?`,
      c.level === "Beginner"
        ? `Yes. The ${c.name} course starts from the basics, and the Lernvo AI tutor explains every topic in simple language.`
        : `This is a ${c.level.toLowerCase()} course. It is easier if you already know the basics of programming; Lernvo AI has beginner courses to start with.`,
    ],
    [`What will I learn in the ${c.name} course?`, `You will learn ${c.topics.map((t) => t.toLowerCase()).join(", ")}, and practise each topic with hands-on exercises and projects.`],
    [`Do I need to install anything to learn ${c.name}?`, "No. You can learn and practise in your browser on a laptop or phone, and install Lernvo AI as an app if you like."],
    c.status === "open"
      ? [`Is the ${c.name} course open now?`, `Yes. The ${c.name} course is open now.`]
      : [`When does the ${c.name} course open?`, `${c.name} is coming soon. Log in to save it to your list and be ready when it opens.`],
  ];
}

const HIGHLIGHTS = [
  [Icon.video, "Short lessons", "Bite-sized lessons with notes and examples."],
  [Icon.terminal, "Hands-on practice", "Code in the browser with instant feedback."],
  [Icon.rocket, "Real projects", "Build projects for your portfolio."],
  [Icon.chat, "AI tutor 24×7", "Ask doubts any time, get simple answers."],
  [Icon.award, "Certificate", "Earn a certificate when you finish."],
  [Icon.phone, "Learn on mobile", "Works on any device, even offline."],
] as const;

export default async function CoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { COURSES, courseById, courseBody, organization } = await getContent();
  const { id } = await params;
  const c = courseById(id);
  // A course that is no longer offered: old links and saved lists go to the course list.
  if (!c) redirect("/courses");
  const faqs = faqsFor(c);
  const modules = courseBody(c.id)?.modules ?? [];
  const related = COURSES.filter((x) => x.group === c.group && x.id !== c.id).slice(0, 8);

  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            {
              "@type": "Course",
              "@id": `${SITE_URL}/courses/${c.id}#course`,
              name: `${c.name} Course`,
              description: describe(c, courseBody(c.id)),
              url: `${SITE_URL}/courses/${c.id}`,
              provider: { "@id": ORG_ID },
              educationalLevel: c.level,
              inLanguage: "en",
              teaches: c.topics,
              about: c.group,
              isAccessibleForFree: true,
            },
            breadcrumbs([["Home", "/"], ["Courses", "/courses"], [c.name, `/courses/${c.id}`]]),
            faqPage(faqs),
          ],
        }}
      />

      <section className="mx-auto max-w-[1100px] px-5 pb-6 pt-8 sm:px-10 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4a5578] [&_a]:inline-block [&_a]:py-2.5">
          <Link href="/" className="hover:text-[#1a7cf5]">Home</Link>
          <span className="mx-1.5">›</span>
          <Link href="/courses" className="hover:text-[#1a7cf5]">Courses</Link>
          <span className="mx-1.5">›</span>
          <span className="text-[#0b1437]">{c.name}</span>
        </nav>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="hp-pop">
            <CourseIcon icon={c.icon} image={c.image} short={c.short} size={88} />
          </div>
          <div>
            <div className="hp-rise flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-[#e8f1ff] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#1a7cf5]">{c.group}</span>
              <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-[#0b1437] ring-1 ring-[#e3eaf7]">{c.level}</span>
              <span className={`rounded-full px-3 py-1 text-xs font-bold ${c.status === "open" ? "bg-[#e9f9ef] text-[#16a34a]" : "bg-[#fff4e5] text-[#d97706]"}`}>{statusText(c)}</span>
            </div>
            <h1 className="hp-rise mt-3 text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] [animation-delay:0.1s] sm:text-[46px]">
              {c.name} course: <span className="text-[#1a7cf5]">learn {c.name} online</span>
            </h1>
          </div>
        </div>
        <p className="hp-rise mt-5 max-w-3xl text-[17px] leading-relaxed text-[#4a5578] [animation-delay:0.2s] sm:text-lg">
          {describe(c, courseBody(c.id))} Built for college students, freshers and working professionals who want job-ready{" "}
          {c.group === "Start Here" ? "AI" : c.group} skills.
        </p>
        <div className="hp-rise mt-6 flex flex-col gap-3 [animation-delay:0.3s] sm:flex-row">
          {modules.length > 0 && (
            <a href="#modules" className="hp-shine hp-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a7cf5] px-7 py-3.5 text-[17px] font-semibold text-white">
              Start learning <Icon.arrow className="h-5 w-5" />
            </a>
          )}
          <Link href="/login" className="hp-shine hp-glow inline-flex items-center justify-center gap-2 rounded-xl bg-[#1a7cf5] px-7 py-3.5 text-[17px] font-semibold text-white">
            {`Save ${c.name} to my list`} <Icon.arrow className="h-5 w-5" />
          </Link>
          <Link href="/courses" className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-[#1a7cf5]/70 bg-white px-7 py-3 text-[17px] font-semibold text-[#0b1437] transition hover:text-[#1a7cf5]">
            Browse all courses
          </Link>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1100px] gap-6 px-5 py-8 sm:px-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-[24px] bg-white p-7 ring-1 ring-[#e7edf8] shadow-[0_18px_40px_-28px_rgba(22,90,200,0.45)]">
          <h2 className="text-2xl font-extrabold">What you will learn in {c.name}</h2>
          <ol className="mt-5 space-y-3">
            {c.topics.map((t, i) => (
              <li key={t} className="flex items-center gap-4 rounded-2xl bg-[#f7faff] p-4 ring-1 ring-[#e7edf8]">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1a7cf5] text-sm font-extrabold text-white">{i + 1}</span>
                <span className="font-semibold">{t}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="rounded-[24px] bg-white p-7 ring-1 ring-[#e7edf8] shadow-[0_18px_40px_-28px_rgba(22,90,200,0.45)]">
          <h2 className="text-2xl font-extrabold">Who this course is for</h2>
          <ul className="mt-5 space-y-3 text-[15.5px] text-[#3a4466]">
            {["College students preparing for placements", "Freshers looking for their first tech job", "Working professionals who want to upskill", c.level === "Beginner" ? "Complete beginners: no experience needed" : "Learners who know programming basics"].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#e9f9ef]">
                  <Icon.check className="h-3 w-3 text-[#16a34a]" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {modules.length > 0 && (
        <section id="modules" className="mx-auto max-w-[1100px] scroll-mt-24 px-5 py-8 sm:px-10">
          <h2 className="text-2xl font-extrabold">{c.name} modules</h2>
          <div className="mt-5 space-y-3">
            {modules.map((m, i) => {
              const video = player(m.video);
              return (
                <details key={`${i}-${m.title}`} open={i === 0} className="group rounded-[20px] bg-white px-5 py-5 ring-1 ring-[#e7edf8] sm:px-7 [&_summary::-webkit-details-marker]:hidden">
                  <summary className="flex cursor-pointer list-none items-center gap-4 text-[17px] font-bold">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#1a7cf5] text-sm font-extrabold text-white">{i + 1}</span>
                    <span className="min-w-0 flex-1">{m.title}</span>
                    <Icon.plus className="h-4 w-4 shrink-0 text-[#1a7cf5] transition group-open:rotate-45" />
                  </summary>
                  <div className="mt-5 space-y-5">
                    {video && <iframe src={video} title={m.title} loading="lazy" allowFullScreen allow="encrypted-media; picture-in-picture" className="aspect-video w-full rounded-2xl" />}
                    {m.video && !video && <a href={m.video} target="_blank" rel="noopener" className="font-semibold text-[#1a7cf5] underline">Open the video</a>}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {m.image && <img src={m.image} alt={m.title} loading="lazy" className="w-full rounded-2xl" />}
                    {m.text && <Rich text={m.text} />}
                  </div>
                </details>
              );
            })}
          </div>
        </section>
      )}

      <section className="mx-auto max-w-[1100px] px-5 py-8 sm:px-10">
        <h2 className="text-2xl font-extrabold">How you learn {c.name} on Lernvo AI</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HIGHLIGHTS.map(([I, t, d]) => (
            <div key={t} className="hp-tile rounded-[20px] bg-white p-5 ring-1 ring-[#e7edf8]">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f1ff] text-[#1a7cf5]">
                <I className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-bold">{t}</h3>
              <p className="mt-1 text-[14.5px] text-[#4a5578]">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-8 sm:px-10">
        <h2 className="text-2xl font-extrabold">{c.name} course FAQ</h2>
        <div className="mt-5 space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="group rounded-[20px] bg-white px-6 py-5 ring-1 ring-[#e7edf8] [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold">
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

      {related.length > 0 && (
        <section className="mx-auto max-w-[1100px] px-5 pb-16 pt-8 sm:px-10">
          <h2 className="text-2xl font-extrabold">{c.group === "Start Here" ? "More courses to start with" : `More ${c.group} courses`}</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((r) => (
              <Link key={r.id} href={`/courses/${r.id}`} className="hp-tile flex items-center gap-3 rounded-[18px] bg-white p-4 ring-1 ring-[#e7edf8]">
                <CourseIcon icon={r.icon} image={r.image} short={r.short} size={40} />
                <span>
                  <span className="block text-[15px] font-bold">{r.name}</span>
                  <span className="block text-xs text-[#4a5578]">{r.level}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </PageShell>
  );
}
