import type { Metadata, Viewport } from "next";
import Image from "next/image";
import JsonLd from "@/components/JsonLd";
import BookButton from "@/components/front/BookButton";
import Connect from "@/components/front/Connect";
import FrontFooter from "@/components/front/FrontFooter";
import FrontHeader from "@/components/front/FrontHeader";
import ScrollMotion from "@/components/front/ScrollMotion";
import { Ico } from "@/components/front/Icons";
import { serif } from "@/components/front/font";
import { breadcrumbs, ORG_ID, organization } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { CAMPUS_PHOTOS, WORKSHOPS } from "@/lib/workshops";
import "@/components/front/front.css";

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

const schema = {
  "@context": "https://schema.org",
  "@graph": [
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
          url: `${SITE_URL}/workshops#${w.id}`,
          image: `${SITE_URL}/front/workshops/${w.pic}-night.webp`,
          description: w.summary,
          provider: { "@id": ORG_ID },
          areaServed: { "@type": "City", name: "Pune" },
        },
      })),
    },
  ],
};

/** One picture with a night and a day version. */
function Pic({ name, alt, sizes, first = false }: { name: string; alt: string; sizes: string; first?: boolean }) {
  return (
    <>
      <Image src={`/front/workshops/${name}-night.webp`} alt={alt} fill sizes={sizes} priority={first} className="wk-night" />
      <Image src={`/front/workshops/${name}-day.webp`} alt={alt} fill sizes={sizes} className="wk-day" />
    </>
  );
}

const SLOTS = ["Students at work", "Full hall", "Trainer teaching", "Group photo", "Certificates", "Student project"];

function Campus() {
  // The empty frames are only for the design preview, never on the live site.
  const slots = process.env.NEXT_PUBLIC_PHOTO_SLOTS === "1" && !CAMPUS_PHOTOS.length;
  if (!CAMPUS_PHOTOS.length && !slots) return null;
  return (
    <section id="campus" className="wk-sec shots">
      <div className="wk-wrap">
        <h2 className="wk-h2 mid">
          From Our <em>Campus Visits</em>
        </h2>
        <ul className="wk-photos">
          {slots
            ? SLOTS.map((t) => (
                <li key={t} className="empty">
                  <Ico name="cap" />
                  Your photo: {t}
                </li>
              ))
            : CAMPUS_PHOTOS.map((p) => (
                <li key={p.src}>
                  <Image src={p.src} alt={p.alt} fill sizes="(max-width: 760px) 100vw, 50vw" />
                  {p.college && <span>{p.college}</span>}
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

export default function WorkshopsPage() {
  return (
    <div id="top" className={`wk ${serif.variable}`}>
      <JsonLd data={schema} />
      <ScrollMotion />
      <FrontHeader at="/workshops" />
      <main>
        <section className="wk-wrap wk-open">
          <h1>
            Explore AI Workshops for <em>Your Campus.</em>
          </h1>
          <div>
            <p>Four hands-on workshops, taught inside your college. Students write the code and finish with a working project.</p>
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
                <Ico name={w.icon} /> {w.name}
              </a>
            ))}
          </nav>
        </section>

        <div className="wk-wrap wk-list">
          {WORKSHOPS.map((w) => (
            <article key={w.id} id={w.id}>
              <div className="wk-shot">
                <Pic name={w.pic} alt={w.picAlt} sizes="(max-width: 1000px) 100vw, 660px" />
              </div>
              <div className="wk-text">
                <h2>{w.name}</h2>
                <p className="lead">{w.summary}</p>
                <h3>What students learn</h3>
                <ul>
                  {w.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <h3>What they build</h3>
                <p>{w.build}</p>
                <h3>Good for</h3>
                <p>{w.fit}</p>
                <p className="wk-when">
                  <Ico name="calendar" /> {w.date ? [w.date, w.venue].filter(Boolean).join(", ") : "Booking open for colleges"}
                </p>
                <BookButton topic={w.name} />
              </div>
            </article>
          ))}
        </div>

        <Campus />
        <Connect />
      </main>
      <FrontFooter />
    </div>
  );
}
