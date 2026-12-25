import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import BookButton from "@/components/front/BookButton";
import Connect from "@/components/front/Connect";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { breadcrumbs, ORG_ID } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getContent, longDate } from "@/lib/content";

const TITLE = "AI Workshops: Agentic AI, Generative AI, Neural Networks & ML | Lernvo AI";
const DESCRIPTION =
  "See the AI workshops Lernvo AI brings to colleges in Pune: agentic AI, generative AI, neural networks and machine learning. What students learn, what they build and how to book.";
const SHARE = { url: `${SITE_URL}/front/workshops/share.jpg`, width: 1200, height: 630, alt: "AI workshop hall with laptops and a big screen" };

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/workshops" },
  openGraph: { type: "website", url: `${SITE_URL}/workshops`, siteName: SITE_NAME, locale: "en_IN", title: TITLE, description: DESCRIPTION, images: [SHARE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [SHARE.url] },
};

export const viewport: Viewport = { themeColor: "#0c1523" };

/** One picture with a night and a day version. */
function Pic({ name, alt, sizes, first = false }: { name: string; alt: string; sizes: string; first?: boolean }) {
  return (
    <>
      <Image src={`/front/workshops/${name}-night.webp`} alt={alt} fill sizes={sizes} priority={first} className="wk-night" />
      <Image src={`/front/workshops/${name}-day.webp`} alt={alt} fill sizes={sizes} className="wk-day" />
    </>
  );
}

async function Campus() {
  const { PHOTOS } = await getContent();
  const photos = PHOTOS.filter((p) => p.where !== "courses");
  if (!photos.length) return null;
  return (
    <section id="campus" className="wk-sec shots">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          From Our <em>Campus Visits</em>
        </h2>
        <ul className="wk-photos">
          {photos.map((p) => (
            <li key={p.id}>
              <Image src={p.src} alt={p.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
              {p.college && <span>{p.college}</span>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default async function WorkshopsPage() {
  const { SITE, WORKSHOPS, organization } = await getContent();
  const schema = [
    organization,
    breadcrumbs([
      ["Home", "/"],
      ["AI Workshops", "/workshops"],
    ]),
    {
      "@type": "ItemList",
      name: "AI workshops for colleges",
      itemListElement: WORKSHOPS.map((w, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Service",
          name: `${w.name} Workshop`,
          serviceType: "AI workshop",
          url: `${SITE_URL}/workshops/${w.id}`,
          image: `${SITE_URL}${w.photo || `/front/workshops/${w.pic || "hall"}-night.webp`}`,
          description: w.summary,
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "City", name: "Pune" },
        },
      })),
    },
];
  const top = SITE.workshops;
  return (
    <FrontPage at="/workshops" form schema={schema}>
        <section className="wk-wrap wk-open">
          <h1>
            {top.title} {top.accent && <em>{top.accent}</em>}
          </h1>
          <div>
            <p>{top.text}</p>
            <a href="#colleges" className="wk-btn full">
              Book a Workshop <Ico name="arrow" />
            </a>
          </div>
          <div className="wk-hall">
            <Pic name="hall" alt="A workshop hall with rows of laptops and a big screen that says Agentic AI Workshop" sizes="(max-width: 1240px) 100vw, 1240px" first />
          </div>
          <nav className="wk-jump" aria-label="Workshops on this page">
            {WORKSHOPS.map((w) => (
              <a key={w.id} href={`#${w.id}`} className="wk-card">
                {w.icon !== "python" && <Ico name={w.icon} />} {w.name}
              </a>
            ))}
          </nav>
        </section>

        <div className="wk-wrap wk-list">
          {WORKSHOPS.map((w) => (
            <article key={w.id} id={w.id}>
              <div className="wk-shot">
                {w.photo ? <Image src={w.photo} alt={`${w.name} workshop`} fill sizes="(max-width: 1000px) 100vw, 660px" /> : <Pic name={w.pic || "hall"} alt={w.picAlt || `${w.name} workshop`} sizes="(max-width: 1000px) 100vw, 660px" />}
              </div>
              <div className="wk-text">
                <h2><Link href={`/workshops/${w.id}`}>{w.name}</Link></h2>
                <p className="lead">{w.summary}</p>
                <h3>What students learn</h3>
                <ul>
                  {w.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                {w.build && (<><h3>What they build</h3><p>{w.build}</p></>)}
                {w.fit && (<><h3>Good for</h3><p>{w.fit}</p></>)}
                <p className="wk-when">
                  <Ico name="calendar" /> {w.date ? [longDate(w.date), w.venue].filter(Boolean).join(", ") : w.venue || "Booking open for colleges"}
                </p>
                <BookButton topic={w.name} />
                <p className="wk-more"><Link href={`/workshops/${w.id}`}>See the full {w.name} workshop</Link></p>
              </div>
            </article>
          ))}
        </div>

        <Campus />
        <Connect />
    </FrontPage>
  );
}
