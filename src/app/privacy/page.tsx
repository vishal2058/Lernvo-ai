import type { Metadata, Viewport } from "next";
import FrontPage from "@/components/front/FrontPage";
import Rich from "@/components/Rich";
import PrivacyChoice from "@/components/site/PrivacyChoice";
import { getContent } from "@/lib/content";
import { breadcrumbs } from "@/lib/schema";

export const metadata: Metadata = { title: "Privacy", description: "What Lernvo AI saves, why, who can see it, and how to change or delete it.", alternates: { canonical: "/privacy" } };
export const viewport: Viewport = { themeColor: "#0c1523" };

const textFor = (email: string) => `This page says in simple words what Lernvo AI saves and how you can change it.

## When you visit without logging in
We count visits to make the website better: the page, the time spent, phone or computer, and the kind of website you came from, such as Google. This has no name, email or IP address in it, and the visit number is forgotten when you close the tab.

## When you make an account
We save your name, email address, photo if you use Google, and the dates you signed up and last logged in. We need this to give you an account.

## Your learning activity, only if you say yes
After login we ask you one question. If you are 18 or older and say yes, we save the pages you open, your time on the website and your course progress with your name. We use it to help you learn and to improve our courses. If you are under 18, please say no. The courses work the same.

## Certificates
When you ask for a certificate we save the name you type, your email address, your test score and the date. Anyone who has your certificate number can check it and see the name, course, college and date.

## When you send us a request
We save the name, post, college or company, phone number and topic you write in the form, so we can call you back.

## Who can see it
Only the Lernvo AI admin. We do not sell it and we do not use it for advertising. It is stored with Google (Firebase and Google Drive), and the website runs on Vercel. They keep it for us.

## How long we keep it
Single visits are deleted after about 90 days. Account details and progress stay until you delete them or ask us to.

## Your choice
You can change your answer below at any time. If you stop, the saved activity is deleted. To see, correct or delete anything else, or to delete your account, write to [${email}](mailto:${email}).`;

export default async function PrivacyPage() {
  const { SITE, organization } = await getContent();
  return (
    <FrontPage at="/privacy" schema={[organization, breadcrumbs([["Home", "/"], ["Privacy", "/privacy"]])]}>
      <article className="wk-wrap wk-read">
        <h1>Privacy</h1>
        <Rich text={textFor(SITE.contact.email)} />
        <div className="wk-card wk-ask">
          <PrivacyChoice />
        </div>
      </article>
    </FrontPage>
  );
}
