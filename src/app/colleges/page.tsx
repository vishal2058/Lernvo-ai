import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { CollegeCard } from "@/components/front/Proof";
import { getContent } from "@/lib/content";
import { breadcrumbs, OG_IMAGE } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

const TITLE = "Colleges We Have Visited for AI Workshops | Lernvo AI";
const DESCRIPTION = "Colleges where Lernvo AI has taught hands-on AI workshops: agentic AI, generative AI, neural networks and machine learning.";

export async function generateMetadata(): Promise<Metadata> {
  const { COLLEGES } = await getContent();
  return {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/colleges" },
  openGraph: { type: "website", url: "/colleges", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  robots: COLLEGES.length ? undefined : { index: false },
  };
}
export const viewport: Viewport = { themeColor: "#0c1523" };

export default async function CollegesPage() {
  const { CONTROL, COLLEGES, SITE, organization } = await getContent();
  if (!CONTROL.pages.colleges) notFound();
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["Colleges", "/colleges"]]),
    { "@type": "ItemList", name: "Colleges visited by Lernvo AI", itemListElement: COLLEGES.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, url: `${SITE_URL}/colleges/${c.id}` })) },
  ];
  return (
    <FrontPage at="/colleges" schema={schema}>
      <section className="wk-wrap wk-title">
        <h1>
          Colleges We Have <em>Visited.</em>
        </h1>
        <p>
          {SITE.proof.number} {SITE.proof.text}.
        </p>
      </section>
      <div className="wk-wrap wk-end-gap">
        <div className="wk-colleges">
          {COLLEGES.map((c) => (
            <CollegeCard key={c.id} c={c} />
          ))}
        </div>
        <p className="wk-all">
          <Link href="/#colleges" className="wk-btn full">
            Invite Us to Your College <Ico name="arrow" />
          </Link>
        </p>
      </div>
    </FrontPage>
  );
}
