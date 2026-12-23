import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import FrontPage from "@/components/front/FrontPage";
import { PostCard } from "@/components/front/Proof";
import { CONTROL, POSTS } from "@/lib/content";
import { breadcrumbs, OG_IMAGE, organization } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

const TITLE = "Blog: Agentic AI, Generative AI and Learning to Code | Lernvo AI";
const DESCRIPTION = "Simple articles from Lernvo AI on agentic AI, generative AI, machine learning and AI workshops for college students.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  // An empty blog should not be in Google.
  robots: POSTS.length ? undefined : { index: false },
};
export const viewport: Viewport = { themeColor: "#0c1523" };

export default function BlogPage() {
  if (!CONTROL.pages.blog) notFound();
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["Blog", "/blog"]]),
    { "@type": "Blog", name: "Lernvo AI Blog", url: `${SITE_URL}/blog`, blogPost: POSTS.map((p) => ({ "@type": "BlogPosting", headline: p.title, url: `${SITE_URL}/blog/${p.id}`, datePublished: p.date })) },
  ];
  return (
    <FrontPage at="/blog" schema={schema}>
      <section className="wk-wrap wk-title">
        <h1>
          The Lernvo AI <em>Blog.</em>
        </h1>
        <p>{POSTS.length ? "Simple articles on AI, coding and our workshops." : "The first article is coming soon."}</p>
      </section>
      <div className="wk-wrap wk-posts wk-end-gap">
        {POSTS.map((p) => (
          <PostCard key={p.id} p={p} />
        ))}
      </div>
    </FrontPage>
  );
}
