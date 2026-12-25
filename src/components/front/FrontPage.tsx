import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import { getContent } from "@/lib/content";
import FrontFooter from "./FrontFooter";
import FrontHeader from "./FrontHeader";
import ScrollMotion from "./ScrollMotion";
import { serif } from "./font";
import "./front.css";
import "@/components/site/site.css";

/** Header, footer, scroll effects and search data for every page in the front page's look. `form` means the enquiry form is on the page. */
export default async function FrontPage({ at, form = false, schema, children }: { at: string; form?: boolean; schema: unknown[]; children: ReactNode }) {
  const { CONTROL, POSTS } = await getContent();
  const { notice } = CONTROL;
  return (
    <div id="top" className={`wk ${serif.variable}`}>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": schema }} />
      <ScrollMotion />
      {notice.on && notice.text && <p className="st-notice">{notice.link ? <a href={notice.link}>{notice.text}</a> : notice.text}</p>}
      <FrontHeader at={at} form={form} blog={POSTS.length > 0} />
      <main>{children}</main>
      <FrontFooter form={form} />
    </div>
  );
}
