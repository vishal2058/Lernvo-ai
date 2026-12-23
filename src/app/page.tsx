import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import localFont from "next/font/local";
import JsonLd from "@/components/JsonLd";
import Connect from "@/components/front/Connect";
import FrontHeader, { Brand } from "@/components/front/FrontHeader";
import { Ico, type IconName } from "@/components/front/Icons";
import { faqPage, ORG_ID, organization, website } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { CONTACT_EMAIL, FRONT_FAQ, WORKSHOPS, type Workshop } from "@/lib/workshops";
import "@/components/front/front.css";

const serif = localFont({
  src: [
    { path: "../fonts/source-serif-normal.woff2", weight: "600", style: "normal" },
    { path: "../fonts/source-serif-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--wk-serif",
  display: "swap",
});

const TITLE = "AI Workshops for Colleges in Pune | Agentic AI & Generative AI | Lernvo AI";
const DESCRIPTION =
  "Lernvo AI conducts hands-on AI workshops in colleges: agentic AI, generative AI, neural networks and machine learning. 15+ colleges in Pune. Book a workshop for your campus or company.";

export const metadata: Metadata = {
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
  ],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: SITE_URL, siteName: SITE_NAME, locale: "en_IN", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [`${SITE_URL}/opengraph-image`] },
};

export const viewport: Viewport = { themeColor: "#0c1523" };

const PROMISES: [IconName, string][] = [
  ["cap", "Live Workshops"],
  ["layers", "Hands-on Projects"],
  ["award", "Certifications"],
  ["pin", "15+ Pune Colleges"],
];

const SKILLS: { name: string; href: string; icon?: IconName }[] = [
  { name: "Agentic AI", href: "#agentic-ai", icon: "agent" },
  { name: "Generative AI", href: "#generative-ai", icon: "spark" },
  { name: "Neural Networks", href: "#neural-networks", icon: "network" },
  { name: "Machine Learning", href: "#machine-learning", icon: "chip" },
  { name: "Prompt Engineering", href: "/courses/prompt-engineering", icon: "prompt" },
  { name: "Python for AI", href: "/courses/python" },
];

const STEPS: [IconName, string, string][] = [
  ["pin", "We come to your campus", "The workshop happens in your own lab or seminar hall."],
  ["prompt", "Students write the code", "They build along with the trainer, step by step."],
  ["layers", "They finish with a project", "Each student or team leaves with something that works."],
];

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { ...organization, areaServed: [{ "@type": "City", name: "Pune" }, { "@type": "Country", name: "India" }], email: CONTACT_EMAIL },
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
      "@id": `${SITE_URL}/#${w.id}`,
      name: `${w.name} Workshop for Colleges`,
      serviceType: "AI workshop",
      description: w.summary,
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "City", name: "Pune" },
      audience: { "@type": "EducationalAudience", educationalRole: "student" },
    })),
    faqPage(FRONT_FAQ),
  ],
};

function When({ w }: { w: Workshop }) {
  return (
    <p className="wk-when">
      <Ico name="calendar" /> {w.date ? [w.date, w.venue].filter(Boolean).join(", ") : "Booking open for colleges"}
    </p>
  );
}

export default function Home() {
  const [lead, ...rest] = WORKSHOPS;
  return (
    <div id="top" className={`wk ${serif.variable}`}>
      <JsonLd data={schema} />
      <FrontHeader />

      <main>
        <section className="wk-hero">
          <div className="wk-pic" aria-hidden="true">
            <Image src="/front/desk-night.webp" alt="" fill priority sizes="(max-width: 1060px) 100vw, 62vw" className="wk-night" />
            <Image src="/front/desk-day.webp" alt="" fill sizes="(max-width: 1060px) 100vw, 62vw" className="wk-day" />
          </div>
          <div className="wk-wrap">
            <div className="wk-lead">
              <p className="wk-tag">Learn • Build • Launch</p>
              <h1>
                Practical AI Workshops for the <em>Next Generation.</em>
              </h1>
              <p className="wk-sub">Live workshops on agentic AI, generative AI and machine learning, taught inside your college. Students learn by building real projects.</p>
              <div className="wk-row">
                <a href="#colleges" className="wk-btn full">
                  Book a Workshop <Ico name="arrow" />
                </a>
                <a href="#workshops" className="wk-btn line">
                  <Ico name="play" /> Explore Workshops
                </a>
              </div>
            </div>
          </div>
        </section>

        <ul className="wk-wrap wk-strip">
          {PROMISES.map(([icon, label]) => (
            <li key={label}>
              <Ico name={icon} /> {label}
            </li>
          ))}
        </ul>

        <section id="skills" className="wk-sec first">
          <div className="wk-wrap">
            <h2 className="wk-h2 mid">
              Explore <em>AI Skills</em>
            </h2>
            <ul className="wk-skills">
              {SKILLS.map((s) => (
                <li key={s.name}>
                  <a href={s.href} className="wk-card">
                    {s.icon ? (
                      <Ico name={s.icon} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/dashboard/python.svg" alt="" width={44} height={44} loading="lazy" className="wk-ico" />
                    )}
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="workshops" className="wk-sec">
          <div className="wk-wrap">
            <h2 className="wk-h2 mid">
              Upcoming <em>Workshops</em>
            </h2>
            <article id={lead.id} className="wk-card wk-first">
              <div>
                <Ico name={lead.icon} className="big" />
                <h3>{lead.name}</h3>
                <p>{lead.summary}</p>
                <p className="wk-why">
                  Agentic AI was the most requested AI skill in job ads from India&rsquo;s global tech centres in 2026.{" "}
                  <a href="https://analyticsindiamag.com/ai-features/ai-skills-gcc-job-ads-asked-for-in-2026" target="_blank" rel="noopener">
                    Analytics India Magazine
                  </a>
                </p>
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
                  <Ico name={w.icon} className="big" />
                  <h3>{w.name}</h3>
                  <p>{w.summary}</p>
                  <h4>What they build</h4>
                  <p>{w.build}</p>
                  <When w={w} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="wk-sec near">
          <div className="wk-wrap wk-proof">
            <div>
              <p className="wk-big">15+</p>
              <h2>colleges in Pune have hosted our workshops</h2>
            </div>
            <ul>
              {STEPS.map(([icon, title, text]) => (
                <li key={title}>
                  <Ico name={icon} />
                  <div>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="wk-wrap" aria-labelledby="see-how">
          <div className="wk-card wk-see">
            <Link href="/courses/python" className="wk-play" aria-label="Open the free Python lessons">
              <span>
                <Ico name="play" />
              </span>
            </Link>
            <div>
              <h2 id="see-how">See How Lernvo AI Teaches</h2>
              <p>Watch short lessons from our Python course. The first three chapters are free, in English and Hindi.</p>
            </div>
            <Link href="/courses/python" className="wk-btn line">
              Watch a Lesson <Ico name="arrow" />
            </Link>
          </div>
        </section>

        <Connect />

        <section id="questions" className="wk-sec last">
          <div className="wk-wrap wk-faq">
            <h2 className="wk-h2">
              Common <em>Questions</em>
            </h2>
            <div>
              {FRONT_FAQ.map(([q, a], i) => (
                <details key={q} open={i === 0}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="wk-end">
        <div className="wk-wrap">
          <div>
            <Brand />
            <p>AI workshops for colleges and companies. Pune, India.</p>
          </div>
          <nav aria-label="Footer">
            <a href="#workshops">Workshops</a>
            <a href="#colleges">For Colleges</a>
            <a href="#companies">For Companies</a>
            <Link href="/courses">Courses</Link>
            <Link href="/login">Login</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </nav>
          <small>© 2026 Lernvo AI</small>
        </div>
      </footer>
    </div>
  );
}
