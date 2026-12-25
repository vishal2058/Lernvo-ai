import type { Metadata } from "next";
import Link from "next/link";
import "@/components/rich.css";
import FrontPage from "@/components/front/FrontPage";
import { getContent } from "@/lib/content";

export const metadata: Metadata = { title: "Page not found" };

export default async function NotFound() {
  const { organization } = await getContent();
  return (
    <FrontPage at="" schema={[organization]}>
      <section className="wk-wrap wk-title">
        <h1>
          This page is <em>not here.</em>
        </h1>
        <p>The link may be old or typed wrong. Try one of these.</p>
      </section>
      <div className="wk-wrap wk-end-gap rich">
        <ul>
          <li><Link href="/">Lernvo AI home</Link></li>
          <li><Link href="/workshops">AI workshops for colleges</Link></li>
          <li><Link href="/courses/python">Free Python course</Link></li>
        </ul>
      </div>
    </FrontPage>
  );
}
