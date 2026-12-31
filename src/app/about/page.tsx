import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@/components/rich.css";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import { Team } from "@/components/front/Proof";
import { getContent } from "@/lib/content";
import { breadcrumbs, OG_IMAGE, ORG_ID } from "@/lib/schema";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const TITLE = "About Lernvo AI (LernvoAI) | AI Education Company in Pune";
const DESCRIPTION = "Lernvo AI, also written LernvoAI, is an AI education company in Pune, India. It teaches hands-on AI workshops in colleges and a free Python course in Hindi and English.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: { type: "website", url: "/about", siteName: SITE_NAME, locale: "en_IN", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE.url] },
};
export const viewport: Viewport = { themeColor: "#0c1523" };

export default async function AboutPage() {
  const { SITE, WORKSHOPS, organization } = await getContent();
  const { email, emailPune, phone, address } = SITE.contact;
  const schema = [
    organization,
    breadcrumbs([["Home", "/"], ["About", "/about"]]),
    { "@type": "AboutPage", "@id": `${SITE_URL}/about#webpage`, url: `${SITE_URL}/about`, name: TITLE, description: DESCRIPTION, inLanguage: "en-IN", about: { "@id": ORG_ID }, mainEntity: { "@id": ORG_ID } },
  ];
  return (
    <FrontPage at="/about" schema={schema}>
      <article className="wk-wrap wk-read">
        <h1>About Lernvo AI</h1>
        <p className="wk-by">Lernvo AI, also written LernvoAI, is an AI education company in Pune, India.</p>
        <div className="rich">
          <p>We teach students to build with AI, not only to hear about it. Our trainers visit colleges and teach in the college&apos;s own lab. Students write the code along with the trainer and finish with a project that works.</p>
          <h2>AI workshops for colleges</h2>
          <p>
            {SITE.proof.number} {SITE.proof.text}. These are the workshops we teach:
          </p>
          <ul>
            {WORKSHOPS.map((w) => (
              <li key={w.id}>
                <Link href={`/workshops/${w.id}`}>{w.name}</Link>: {w.summary}
              </li>
            ))}
          </ul>
          <h2>Training for companies</h2>
          <p>
            We also plan workshops for company teams around the work they do. <Link href="/#companies">Tell us about your team</Link>.
          </p>
          <h2>Learn Python free, in Hindi or English</h2>
          <p>
            Our <Link href="/courses/python">Python course</Link> has 21 short chapters with videos, practice questions and a certificate. It is also available <Link href="/hi/courses/python">in Hindi</Link>.
          </p>
          <h2>Contact</h2>
          <p>
            Email <a href={`mailto:${email}`}>{email}</a>
            {emailPune && <> or <a href={`mailto:${emailPune}`}>{emailPune}</a></>}
            {phone && <>, phone <a href={`tel:${phone.replace(/[^\d+]/g, "")}`}>{phone}</a></>}
            {address && <>. We are based in {address}</>}.
          </p>
          <p>The official website of Lernvo AI is www.lernvoai.com.</p>
        </div>
        <div className="wk-card wk-ask">
          <h2>Want an AI workshop at your college?</h2>
          <Link href="/#colleges" className="wk-btn full">
            Book a Workshop <Ico name="arrow" />
          </Link>
        </div>
      </article>
      <Team />
    </FrontPage>
  );
}
