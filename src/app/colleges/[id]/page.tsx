import type { Metadata, Viewport } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import FrontPage from "@/components/front/FrontPage";
import { Ico } from "@/components/front/Icons";
import Rich from "@/components/Rich";
import { getContent, longDate, NONE, type College } from "@/lib/content";
import { breadcrumbs, OG_IMAGE } from "@/lib/schema";
import { SITE_URL } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

// A page that was not there at the last build is made whole on its first visit, so it never opens half empty.
export const instant = false;
export async function generateStaticParams() {
  const { COLLEGES } = await getContent();
  return COLLEGES.length ? COLLEGES.map((c) => ({ id: c.id })) : [{ id: NONE }];
}
export const viewport: Viewport = { themeColor: "#0c1523" };

const about = (c: College) =>
  `Lernvo AI taught ${c.topic ? `a ${c.topic} workshop` : "an AI workshop"} at ${c.name}${c.city ? `, ${c.city}` : ""}${c.date ? ` on ${longDate(c.date)}` : ""}${c.students ? ` for ${c.students} students` : ""}.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { COLLEGES } = await getContent();
  const { id } = await params;
  const c = COLLEGES.find((x) => x.id === id);
  if (!c) return { robots: { index: false } };
  const title = `${c.topic || "AI"} Workshop at ${c.name} | Lernvo AI`;
  const images = c.photo ? [{ url: `${SITE_URL}${c.photo}`, alt: c.name }] : [OG_IMAGE];
  return { title: { absolute: title }, description: about(c), alternates: { canonical: `/colleges/${c.id}` }, openGraph: { type: "article", url: `/colleges/${c.id}`, title, description: about(c), images } };
}

export default async function CollegePage({ params }: Props) {
  const { COLLEGES, organization } = await getContent();
  const { id } = await params;
  const c = COLLEGES.find((x) => x.id === id);
  if (!c) notFound();
  const facts = [["Workshop", c.topic], ["Date", longDate(c.date)], ["Students", c.students], ["City", c.city]].filter(([, v]) => v);
  return (
    <FrontPage at="/colleges" schema={[organization, breadcrumbs([["Home", "/"], ["Colleges", "/colleges"], [c.name, `/colleges/${c.id}`]])]}>
      <article className="wk-wrap wk-read">
        <Link href="/colleges" className="wk-back">
          <Ico name="arrow" /> All colleges
        </Link>
        <h1>{c.name}</h1>
        {!c.text && <p className="wk-by">{about(c)}</p>}
        {facts.length > 0 && (
          <dl className="wk-facts">
            {facts.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        )}
        {c.photo && (
          <div className="wk-lead-pic">
            <Image src={c.photo} alt={`Lernvo AI workshop at ${c.name}`} fill priority sizes="(max-width: 900px) 100vw, 860px" />
          </div>
        )}
        {c.text && <Rich text={c.text} />}
        {c.photos.length > 0 && (
          <ul className="wk-photos">
            {c.photos.map((p) => (
              <li key={p.src}>
                <Image src={p.src} alt={p.alt || `Workshop at ${c.name}`} fill sizes="(max-width: 760px) 100vw, 50vw" />
              </li>
            ))}
          </ul>
        )}
        <div className="wk-card wk-ask">
          <h2>Bring this workshop to your college</h2>
          <Link href="/#colleges" className="wk-btn full">
            Book a Workshop <Ico name="arrow" />
          </Link>
        </div>
      </article>
    </FrontPage>
  );
}
