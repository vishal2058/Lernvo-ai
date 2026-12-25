import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import FrontPage from "@/components/front/FrontPage";
import { PostCard } from "@/components/front/Proof";
import { getContent } from "@/lib/content";
import { postsByTopic } from "@/lib/post-topics";
import { breadcrumbs, OG_IMAGE } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

const TITLE = "AI and Machine Learning Articles for Students | Lernvo AI";
const DESCRIPTION = "Free, simple articles on artificial intelligence, machine learning, generative AI and AI agents, with Python examples and project ideas for college students.";

export async function generateMetadata(): Promise<Metadata> {
  const { POSTS } = await getContent();
  return {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/blog" },
  openGraph: { type: "website", url: "/blog", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  // An empty blog should not be in Google.
  robots: POSTS.length ? undefined : { index: false },
  };
}
export const viewport: Viewport = { themeColor: "#0c1523" };

export default async function BlogPage() {
  const { CONTROL, POSTS, organization } = await getContent();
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
      <div className="wk-wrap wk-end-gap wk-shelves">
        {postsByTopic(POSTS).map((g) => (
          <section key={g.name}>
            <h2>{g.name}</h2>
            <div className="wk-posts">
              {g.posts.map((p) => (
                <PostCard key={p.id} p={p} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </FrontPage>
  );
}
