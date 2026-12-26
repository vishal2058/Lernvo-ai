import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import CourseLink from "@/components/front/CourseLink";
import Connect from "@/components/front/Connect";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { Colleges, Companies, LatestPosts, Team, Testimonials } from "@/components/front/Proof";
import { faqPage, ORG_ID, website } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getContent, longDate, type FrontIcon, type Workshop } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const { title: TITLE, description: DESCRIPTION } = (await getContent()).SITE.seo;
  return {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    "AI workshop for colleges",
    "AI workshop in Pune",
    "agentic AI workshop",
    "generative AI workshop",
    "machine learning workshop",
    "neural network workshop",
    "AI workshop for engineering students",
    "corporate AI training Pune",
    "AI skill development for students",
    "Lernvo AI",
    "LernvoAI",
  ],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: SITE_URL, siteName: SITE_NAME, locale: "en_IN", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [`${SITE_URL}/opengraph-image`] },
  };
}

export const viewport: Viewport = { themeColor: "#0c1523" };

/** Workshops are on this page. Python needs a student account. */
function SkillLink({ skill, children }: { skill: { link: string }; children: ReactNode }) {
  if (skill.link === "/courses/python" || skill.link === "/courses/ai-fundamentals")
    return (
      <CourseLink href={skill.link} to={skill.link} className="wk-card">
        {children}
      </CourseLink>
    );
  return (
    <a href={skill.link} className="wk-card">
      {children}
    </a>
  );
}

/** An icon chosen in the admin panel. */
function Mark({ name, className }: { name: FrontIcon; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (name === "python") return <img src="/dashboard/python.svg" alt="" width={44} height={44} loading="lazy" className={`wk-ico ${className ?? ""}`} />;
  return <Ico name={name} className={className} />;
}

function When({ w }: { w: Workshop }) {
  return (
    <p className="wk-when">
      <Ico name="calendar" /> {w.date ? [longDate(w.date), w.venue].filter(Boolean).join(", ") : w.venue || "Booking open for colleges"}
    </p>
  );
}

export default async function Home() {
  const { CONTROL, COURSES, SITE, WORKSHOPS, organization } = await getContent();
  const { title: TITLE, description: DESCRIPTION } = SITE.seo;
  const schema = [
    organization,
    website,
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en-IN",
      about: { "@id": ORG_ID },
    },
    ...WORKSHOPS.map((w) => ({
      "@type": "Service",
      "@id": `${SITE_URL}/workshops/${w.id}#service`,
      url: `${SITE_URL}/workshops/${w.id}`,
      name: `${w.name} Workshop for Colleges`,
      serviceType: "AI workshop",
      description: w.summary,
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "City", name: "Pune" },
      audience: { "@type": "EducationalAudience", educationalRole: "student" },
    })),
  ...(CONTROL.front.faq && SITE.faq.length ? [faqPage(SITE.faq.map((f) => [f.question, f.answer]))] : []),
];
  const [lead, ...rest] = WORKSHOPS;
  const { hero, why, proof } = SITE;
  const on = CONTROL.front;
  return (
    <FrontPage at="/" form schema={schema}>
        <section className="wk-hero">
          <div className="wk-pic" aria-hidden="true">
            {hero.photo ? (
              <Image src={hero.photo} alt="" fill priority sizes="(max-width: 1060px) 100vw, 62vw" />
            ) : (
              <>
                <Image src="/front/desk-night.webp" alt="" fill priority sizes="(max-width: 1060px) 100vw, 62vw" className="wk-night" />
                <Image src="/front/desk-day.webp" alt="" fill sizes="(max-width: 1060px) 100vw, 62vw" className="wk-day" />
              </>
            )}
          </div>
          <div className="wk-wrap">
            <div className="wk-lead">
              <p className="wk-tag">{hero.tag}</p>
              <h1>
                {hero.title} {hero.accent && <em>{hero.accent}</em>}
              </h1>
              <p className="wk-sub">{hero.text}</p>
              <div className="wk-row">
                <a href="#colleges" className="wk-btn full">
                  {hero.button} <Ico name="arrow" />
                </a>
                <Link href="/workshops" className="wk-btn line">
                  <Ico name="play" /> {hero.button2}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* The two people who come here: a college that wants a workshop, and a student who wants to learn. */}
        <section className="wk-wrap wk-doors" aria-label="Start here">
          <article className="wk-card">
            <Ico name="cap" className="big" />
            <h2>I am from a college</h2>
            <p>Take a hands-on AI workshop from us, on your own campus.</p>
            <ol>
              <li>Choose a topic</li>
              <li>Send us your dates and number of students</li>
              <li>We come and teach in your lab</li>
            </ol>
            <a href="#colleges" className="wk-btn full">
              Book a Workshop <Ico name="arrow" />
            </a>
            <Link href="/workshops" className="wk-door-link">See the {WORKSHOPS.length} workshops</Link>
          </article>
          {on.courses && (
            <article className="wk-card">
              <Ico name="prompt" className="big" />
              <h2>I am a student</h2>
              <p>{SITE.courses.title}. {SITE.courses.text}</p>
              <ol>
                <li>Make a free account</li>
                <li>Follow the next step on your dashboard</li>
                <li>Finish a course and get your certificate</li>
              </ol>
              <CourseLink href="/courses/python" to="/dashboard" className="wk-btn full">
                Start Learning Free <Ico name="arrow" />
              </CourseLink>
              <Link href="/courses" className="wk-door-link">See all {COURSES.length} courses</Link>
            </article>
          )}
        </section>

        {on.promises && (
        <ul className="wk-wrap wk-strip">
          {SITE.promises.map(({ icon, label }) => (
            <li key={label}>
              <Mark name={icon} /> {label}
            </li>
          ))}
        </ul>
        )}

        {on.skills && (
        <section id="skills" className="wk-sec first">
          <div className="wk-wrap">
            <h2 className="wk-h2 mid">
              Trending <em>skills for 2027</em>
            </h2>
            <ul className="wk-skills">
              {SITE.skills.map((s) => (
                <li key={s.name}>
                  <SkillLink skill={s}>
                    <Mark name={s.icon} />
                    {s.name}
                  </SkillLink>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        {on.workshops && (
        <section id="workshops" className="wk-sec">
          <div className="wk-wrap">
            <h2 className="wk-h2 mid">
              Upcoming <em>Workshops</em>
            </h2>
            <article id={lead.id} className="wk-card wk-first">
              <div>
                <Mark name={lead.icon} className="big" />
                <h3><Link href={`/workshops/${lead.id}`}>{lead.name}</Link></h3>
                <p>{lead.summary}</p>
                {why.text && (
                  <p className="wk-why">
                    {why.text}{" "}
                    {why.link && (
                      <a href={why.link} target="_blank" rel="noopener">
                        {why.source || "Source"}
                      </a>
                    )}
                  </p>
                )}
              </div>
              <div>
                <h4>What students learn</h4>
                <ul>
                  {lead.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h4>What they build</h4>
                <p>{lead.build}</p>
                <div className="wk-foot">
                  <When w={lead} />
                  <a href="#colleges" className="wk-btn full sm">
                    Book This Workshop <Ico name="arrow" />
                  </a>
                </div>
              </div>
            </article>
            <div className="wk-three">
              {rest.map((w) => (
                <article key={w.id} id={w.id} className="wk-card">
                  <Mark name={w.icon} className="big" />
                  <h3><Link href={`/workshops/${w.id}`}>{w.name}</Link></h3>
                  <p>{w.summary}</p>
                  <h4>What they build</h4>
                  <p>{w.build}</p>
                  <When w={w} />
                </article>
              ))}
            </div>
            <p className="wk-all">
              <Link href="/workshops" className="wk-btn line">
                See All Workshops <Ico name="arrow" />
              </Link>
            </p>
          </div>
        </section>
        )}

        {on.proof && (
        <section className="wk-sec near">
          <div className="wk-wrap wk-proof">
            <div>
              <p className="wk-big">{proof.number}</p>
              <h2>{proof.text}</h2>
            </div>
            <ul>
              {proof.steps.map(({ icon, title, text }) => (
                <li key={title}>
                  <Mark name={icon} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
        )}

        <section id="about" className="wk-sec near">
          <div className="wk-wrap">
            <h2 className="wk-h2 mid">
              What is <em>Lernvo AI?</em>
            </h2>
            <p className="wk-about">
              Lernvo AI, also written LernvoAI, is an AI education company in Pune, India. We teach hands-on AI workshops inside colleges, train company teams, and run a free{" "}
              <Link href="/courses/python">Python course</Link>, a free <Link href="/courses/ai-fundamentals">AI Fundamentals course</Link> and a free <Link href="/courses/prompt-engineering">Prompt Engineering course</Link> in Hindi and English. <Link href="/about">More about Lernvo AI</Link>
            </p>
          </div>
        </section>

        <Colleges />
        <Testimonials />
        <Companies />

        <Connect />
        <Team />
        <LatestPosts />

        {on.faq && SITE.faq.length > 0 && (
        <section id="questions" className="wk-sec last">
          <div className="wk-wrap wk-faq">
            <h2 className="wk-h2">
              Common <em>Questions</em>
            </h2>
            <div>
              {SITE.faq.map(({ question: q, answer: a }, i) => (
                <details key={q} open={i === 0}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        )}
    </FrontPage>
  );
}
