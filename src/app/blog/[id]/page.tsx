import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { PostCard } from "@/components/front/Proof";
import Rich, { headings } from "@/components/Rich";
import { getContent, longDate, NONE } from "@/lib/content";
import { minutes, readNext, shareImage } from "@/lib/post-topics";
import { breadcrumbs, OG_IMAGE, ORG_ID } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export async function generateStaticParams() {
  const { POSTS } = await getContent();
  return POSTS.length ? POSTS.map((p) => ({ id: p.id })) : [{ id: NONE }];
}
export const viewport: Viewport = { themeColor: "#0c1523" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { POSTS } = await getContent();
  const { id } = await params;
  const p = POSTS.find((x) => x.id === id);
  if (!p) return { robots: { index: false } };
  const images = p.image ? [{ url: `${SITE_URL}${shareImage(p)}`, alt: p.title }] : [OG_IMAGE];
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/blog/${p.id}` },
    openGraph: { type: "article", url: `/blog/${p.id}`, title: p.title, description: p.summary, publishedTime: p.date, images },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images: images.map((i) => i.url) },
  };
}

export default async function PostPage({ params }: Props) {
  const { POSTS, organization } = await getContent();
  const { id } = await params;
  const p = POSTS.find((x) => x.id === id);
  if (!p) notFound();
  const { topic, posts: more } = readNext(POSTS, p.id);
  const parts = headings(p.text);
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.id}`]]),
    {
      "@type": "BlogPosting",
      headline: p.title,
      description: p.summary,
      datePublished: p.date,
      image: p.image ? `${SITE_URL}${shareImage(p)}` : OG_IMAGE.url,
      author: p.author ? { "@type": "Person", name: p.author } : { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: `${SITE_URL}/blog/${p.id}`,
      inLanguage: "en-IN",
    },
  ];
  return (
    <FrontPage at="/blog" schema={schema}>
      <div className="wk-along" aria-hidden="true" />
      <article className="wk-wrap wk-read wk-article">
        <Link href="/blog" className="wk-back">
          <Ico name="arrow" /> All articles
        </Link>
        <h1>{p.title}</h1>
        <p className="wk-intro">{p.summary}</p>
        <p className="wk-by">
          {topic && <span className="wk-chip">{topic.name}</span>}
          <span>{p.author || "Lernvo AI"}</span>
          <time dateTime={p.date}>{longDate(p.date)}</time>
          <span>{minutes(p)} min read</span>
        </p>
        {p.image && (
          <div className="wk-lead-pic">
            <Image src={p.image} alt={p.title} fill priority sizes="(max-width: 1100px) 100vw, 1060px" />
          </div>
        )}
        <div className="wk-page">
          {parts.length > 2 && (
            <nav className="wk-toc" aria-label="On this page">
              <strong>On this page</strong>
              <ol>
                {parts.map((h) => (
                  <li key={h.id}>
                    <a href={`#${h.id}`}>{h.name}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          <div className="wk-column">
        <Rich text={p.text} />
        {topic?.link && (
          <p className="wk-more">
            See also: <Link href={topic.link[1]}>{topic.link[0]}</Link>
          </p>
        )}
        <div className="wk-card wk-ask">
          <h2>Want an AI workshop at your college?</h2>
          <Link href="/#colleges" className="wk-btn full">
            Book a Workshop <Ico name="arrow" />
          </Link>
        </div>
          </div>
        </div>
      </article>
      {more.length > 0 && (
        <section className="wk-wrap wk-end-gap">
          <h2 className="wk-h2 mid">Keep Reading</h2>
          <div className="wk-posts">
            {more.map((x) => (
              <PostCard key={x.id} p={x} />
            ))}
          </div>
        </section>
      )}
    </FrontPage>
  );
}
