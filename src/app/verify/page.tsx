import type { Metadata, Viewport } from "next";
import FrontPage from "@/components/front/FrontPage";
import VerifyBox from "@/components/site/VerifyBox";
import { breadcrumbs } from "@/lib/schema";
import { getContent } from "@/lib/content";

const DESCRIPTION = "Check if a Lernvo AI certificate is real. Type the certificate number to see the name, the course and the date.";
export const metadata: Metadata = { title: "Check a Certificate", description: DESCRIPTION, alternates: { canonical: "/verify" } };
export const viewport: Viewport = { themeColor: "#0c1523" };

export default async function VerifyPage() {
  const { organization } = await getContent();
  return (
    <FrontPage at="/verify" schema={[organization, breadcrumbs([["Home", "/"], ["Check a certificate", "/verify"]])]}>
      <section className="wk-wrap wk-title">
        <h1>
          Check a <em>Certificate.</em>
        </h1>
        <p>Every Lernvo AI certificate has its own number. Colleges and companies can check it here.</p>
      </section>
      <div className="wk-wrap wk-end-gap">
        <VerifyBox />
      </div>
    </FrontPage>
  );
}
