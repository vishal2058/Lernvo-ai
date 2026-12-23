import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { PostCard } from "@/components/front/Proof";
import Rich from "@/components/Rich";
import { longDate, NONE, POSTS } from "@/lib/content";
import { breadcrumbs, OG_IMAGE, ORG_ID, organization } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export const generateStaticParams = () => (POSTS.length ? POSTS.map((p) => ({ id: p.id })) : [{ id: NONE }]);
export const viewport: Viewport = { themeColor: "#0c1523" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const p = POSTS.find((x) => x.id === id);
  if (!p) return { robots: { index: false } };
  const images = p.image ? [{ url: `${SITE_URL}${p.image}`, alt: p.title }] : [OG_IMAGE];
  return {
    title: p.title,
    description: p.summary,
    alternates: { canonical: `/blog/${p.id}` },
    openGraph: { type: "article", url: `/blog/${p.id}`, title: p.title, description: p.summary, publishedTime: p.date, images },
    twitter: { card: "summary_large_image", title: p.title, description: p.summary, images: images.map((i) => i.url) },
  };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const p = POSTS.find((x) => x.id === id);
  if (!p) notFound();
  const more = POSTS.filter((x) => x.id !== p.id).slice(0, 3);
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["Blog", "/blog"], [p.title, `/blog/${p.id}`]]),
    {
      "@type": "BlogPosting",
      headline: p.title,
      description: p.summary,
      datePublished: p.date,
      image: p.image ? `${SITE_URL}${p.image}` : OG_IMAGE.url,
      author: p.author ? { "@type": "Person", name: p.author } : { "@id": ORG_ID },
      publisher: { "@id": ORG_ID },
      mainEntityOfPage: `${SITE_URL}/blog/${p.id}`,
      inLanguage: "en-IN",
    },
  ];
  return (
    <FrontPage at="/blog" schema={schema}>
      <article className="wk-wrap wk-read">
        <Link href="/blog" className="wk-back">
          <Ico name="arrow" /> All articles
        </Link>
        <h1>{p.title}</h1>
        <p className="wk-by">{[longDate(p.date), p.author].filter(Boolean).join(", ")}</p>
        {p.image && (
          <div className="wk-lead-pic">
            <Image src={p.image} alt={p.title} fill priority sizes="(max-width: 900px) 100vw, 860px" />
          </div>
        )}
        <Rich text={p.text} />
        <div className="wk-card wk-ask">
          <h2>Want an AI workshop at your college?</h2>
          <Link href="/#colleges" className="wk-btn full">
            Book a Workshop <Ico name="arrow" />
          </Link>
        </div>
      </article>
      {more.length > 0 && (
        <section className="wk-wrap wk-end-gap">
          <h2 className="wk-h2 mid">More Articles</h2>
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
