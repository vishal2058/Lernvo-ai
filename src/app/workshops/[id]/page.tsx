import { Fragment } from "react";
import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import "@/components/rich.css";
import { notFound } from "next/navigation";
import BookButton from "@/components/front/BookButton";
import Connect from "@/components/front/Connect";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { getContent, longDate, NONE, type Workshop } from "@/lib/content";
import { breadcrumbs, faqPage, ORG_ID } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { GUIDES } from "@/lib/workshop-guides";

type Props = { params: Promise<{ id: string }> };

// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export async function generateStaticParams() {
  const { WORKSHOPS } = await getContent();
  return WORKSHOPS.length ? WORKSHOPS.map((w) => ({ id: w.id })) : [{ id: NONE }];
}
export const viewport: Viewport = { themeColor: "#0c1523" };

const picture = (w: Workshop) => w.photo || `/front/workshops/${w.pic || "hall"}-night.webp`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { WORKSHOPS } = await getContent();
  const { id } = await params;
  const w = WORKSHOPS.find((x) => x.id === id);
  if (!w) return { robots: { index: false } };
  const title = `${GUIDES[id]?.title ?? `${w.name} Workshop for Colleges`} | ${SITE_NAME}`;
  const description = GUIDES[id]?.description ?? w.summary;
  const image = { url: `${SITE_URL}${picture(w)}`, alt: w.picAlt || `${w.name} workshop` };
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: `/workshops/${id}` },
    openGraph: { type: "website", url: `/workshops/${id}`, siteName: SITE_NAME, locale: "en_IN", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function WorkshopPage({ params }: Props) {
  const { POSTS, WORKSHOPS, organization } = await getContent();
  const { id } = await params;
  const w = WORKSHOPS.find((x) => x.id === id);
  if (!w) notFound();
  const g = GUIDES[id];
  const post = POSTS.find((p) => p.id === g?.post);
  const facts = [["Good for", w.fit], ["Students build", w.build], ["When", [longDate(w.date), w.venue].filter(Boolean).join(", ") || "Booking open for colleges"]].filter(([, v]) => v);
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["AI Workshops", "/workshops"], [w.name, `/workshops/${id}`]]),
    {
      "@type": "Service",
      "@id": `${SITE_URL}/workshops/${id}#service`,
      name: `${w.name} Workshop for Colleges`,
      serviceType: "AI workshop",
      url: `${SITE_URL}/workshops/${id}`,
      image: `${SITE_URL}${picture(w)}`,
      description: g?.description ?? w.summary,
      provider: { "@id": ORG_ID },
      areaServed: { "@type": "City", name: "Pune" },
      audience: { "@type": "EducationalAudience", educationalRole: "student" },
    },
    ...(g ? [faqPage(g.faq)] : []),
  ];
  return (
    <FrontPage at="/workshops" form schema={schema}>
      <article className="wk-wrap wk-read">
        <Link href="/workshops" className="wk-back">
          <Ico name="arrow" /> All workshops
        </Link>
        <h1>{w.name} Workshop for Colleges</h1>
        <p className="wk-by">{w.summary}</p>
        <div className="wk-lead-pic">
          <Image src={picture(w)} alt={w.picAlt || `${w.name} workshop`} fill priority sizes="(max-width: 900px) 100vw, 860px" />
        </div>
        <dl className="wk-facts wk-facts-gap">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
        <div className="rich">
          {g?.intro.map((t) => <p key={t}>{t}</p>)}
          <h2>What students learn</h2>
          {g ? (
            g.topics.map((t) => (
              <Fragment key={t.title}>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </Fragment>
            ))
          ) : (
            <ul>
              {w.topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          )}
          <h2>How the workshop runs</h2>
          <p>Lernvo AI trainers come to your campus and teach in your own lab or seminar hall. Students write the code along with the trainer and finish with a working project.</p>
          {g && (
            <>
              <h2>Common questions</h2>
              {g.faq.map(([q, a]) => (
                <Fragment key={q}>
                  <h3>{q}</h3>
                  <p>{a}</p>
                </Fragment>
              ))}
            </>
          )}
          <h2>Read next</h2>
          <ul>
            {post && (
              <li>
                <Link href={`/blog/${post.id}`}>{post.title}</Link>
              </li>
            )}
            {WORKSHOPS.filter((x) => x.id !== id).map((x) => (
              <li key={x.id}>
                <Link href={`/workshops/${x.id}`}>{x.name} workshop</Link>
              </li>
            ))}
            <li>
              <Link href="/courses/python">Free Python course in Hindi and English</Link>
            </li>
          </ul>
        </div>
        <div className="wk-card wk-ask">
          <h2>Bring this workshop to your college</h2>
          <BookButton topic={w.name} />
        </div>
      </article>
      <Connect />
    </FrontPage>
  );
}
