import type { Metadata, Viewport } from "next";
import JsonLd from "@/components/JsonLd";
import SiteHeader from "@/components/home/SiteHeader";
import Footer from "@/components/home/Footer";
import { About, Branches, Close, Courses, Hero, Projects, Questions } from "@/components/landing/Sections";
import TryIt from "@/components/landing/TryIt";
import TutorDemo from "@/components/landing/TutorDemo";
import { FAQ } from "@/lib/faq";
import { courseList, faqPage, organization, website } from "@/lib/schema";
import "@/components/landing/landing.css";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function Home() {
  return (
    <div className="hp flex min-h-dvh flex-1 flex-col">
      <JsonLd data={{ "@context": "https://schema.org", "@graph": [organization, website, courseList(), faqPage(FAQ)] }} />
      <SiteHeader />
      <main className="lp flex-1">
        <Hero />
        <TryIt />
        <Branches />
        <Courses />
        <TutorDemo />
        <Projects />
        <About />
        <Questions />
        <Close />
      </main>
      <Footer />
    </div>
  );
}
