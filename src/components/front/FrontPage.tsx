import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import { POSTS } from "@/lib/content";
import FrontFooter from "./FrontFooter";
import FrontHeader from "./FrontHeader";
import ScrollMotion from "./ScrollMotion";
import { serif } from "./font";
import "./front.css";

/** Header, footer, scroll effects and search data for every page in the front page's look. `form` means the enquiry form is on the page. */
export default function FrontPage({ at, form = false, schema, children }: { at: string; form?: boolean; schema: unknown[]; children: ReactNode }) {
  return (
    <div id="top" className={`wk ${serif.variable}`}>
      <JsonLd data={{ "@context": "https://schema.org", "@graph": schema }} />
      <ScrollMotion />
      <FrontHeader at={at} form={form} blog={POSTS.length > 0} />
      <main>{children}</main>
      <FrontFooter form={form} />
    </div>
  );
}
