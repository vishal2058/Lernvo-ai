import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import CourseLink from "@/components/front/CourseLink";
import PageShell, { CourseIcon } from "@/components/courses/PageShell";
import { getContent } from "@/lib/content";
import { statusText } from "@/lib/courses";
import { breadcrumbs, courseList, OG_IMAGE } from "@/lib/schema";

export async function generateMetadata(): Promise<Metadata> {
  const { COURSES } = await getContent();
  return {
  title: "All Courses – Learn Coding, AI, Machine Learning, Data Science & More",
  description: `Browse ${COURSES.length} online courses on Lernvo AI: Python, Java, JavaScript, full stack web development, AI, machine learning, data science, cloud, DevOps, cybersecurity and DSA, with a personal AI tutor.`,
  alternates: { canonical: "/courses" },
  openGraph: { url: "/courses", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE.url] },
  };
}

const CARD =
  "hp-tile group flex items-start gap-4 rounded-[20px] bg-white p-5 ring-1 ring-[#e7edf8] shadow-[0_14px_30px_-24px_rgba(22,90,200,0.5)]";

export default async function CoursesPage() {
  const { COURSES, COURSE_GROUPS, PHOTOS } = await getContent();
  const photos = PHOTOS.filter((p) => p.where !== "workshops");
  return (
    <PageShell>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [courseList(COURSES), breadcrumbs([["Home", "/"], ["Courses", "/courses"]])] }} />
      <section className="mx-auto max-w-[1280px] px-5 pb-6 pt-8 sm:px-10 sm:pt-12">
        <nav aria-label="Breadcrumb" className="text-sm text-[#4a5578] [&_a]:inline-block [&_a]:py-2.5">
          <Link href="/" className="hover:text-[#1a7cf5]">Home</Link> <span className="mx-1.5">›</span> <span className="text-[#0b1437]">Courses</span>
        </nav>
        <h1 className="hp-rise mt-4 max-w-3xl text-[34px] font-extrabold leading-[1.1] tracking-[-0.02em] sm:text-[48px]">
          All courses: learn coding, <span className="text-[#1a7cf5]">AI</span> and data science online
        </h1>
        <p className="hp-rise mt-4 max-w-2xl text-[17px] leading-relaxed text-[#4a5578] [animation-delay:0.12s] sm:text-lg">
          {COURSES.length} job-ready courses in the newest technologies, from your first programming language to machine
          learning, generative AI, cloud and cybersecurity. Every course comes with practice, real projects and a personal AI
          tutor. Python is open now.
        </p>
        <div className="hp-rise mt-6 flex flex-wrap gap-2 [animation-delay:0.24s]">
          {COURSE_GROUPS.map((g) => (
            <a key={g} href={`#${g.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`} className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0b1437] ring-1 ring-[#e3eaf7] transition hover:-translate-y-0.5 hover:text-[#1a7cf5]">
              {g}
            </a>
          ))}
        </div>
      </section>

      {COURSE_GROUPS.map((g) => {
        const list = COURSES.filter((c) => c.group === g);
        return (
          <section key={g} id={g.toLowerCase().replace(/[^a-z0-9]+/g, "-")} className="mx-auto max-w-[1280px] px-5 py-8 sm:px-10">
            <h2 className="text-2xl font-extrabold sm:text-[28px]">
              {g} courses <span className="text-base font-semibold text-[#6b7699]">({list.length})</span>
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {list.map((c) => {
                const card = (
                  <>
                    <CourseIcon icon={c.icon} image={c.image} short={c.short} size={48} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold group-hover:text-[#1a7cf5]">{c.name}</span>
                      <span className="mt-0.5 block text-[13px] text-[#4a5578]">{c.level} · {c.topics.length} modules</span>
                      <span className={`mt-2 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${c.status === "open" ? "bg-[#e9f9ef] text-[#16a34a]" : "bg-[#fff4e5] text-[#d97706]"}`}>
                        {statusText(c)}
                      </span>
                    </span>
                  </>
                );
                // An open course needs a student account. The others only show what is coming.
                return c.status === "open" ? (
                  <CourseLink key={c.id} href={`/courses/${c.id}`} to={`/courses/${c.id}`} className={CARD}>
                    {card}
                  </CourseLink>
                ) : (
                  <Link key={c.id} href={`/courses/${c.id}`} className={CARD}>
                    {card}
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      {photos.length > 0 && (
        <section className="mx-auto max-w-[1280px] px-5 py-8 sm:px-10">
          <h2 className="text-2xl font-extrabold sm:text-[28px]">From our classrooms</h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => (
              <figure key={p.id} className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#e8f1ff]">
                <Image src={p.src} alt={p.alt} fill sizes="(max-width: 640px) 100vw, 400px" className="object-cover" />
              </figure>
            ))}
          </div>
        </section>
      )}
      <div className="h-12" />
    </PageShell>
  );
}
