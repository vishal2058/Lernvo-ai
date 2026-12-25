import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/courses/PageShell";
import { chapterBySlug, chapters, type Lang } from "@/lib/python-course";
import { CHAPTERS, courseHref, FREE_CHAPTERS, posterOf, videoOf } from "@/lib/python-course/info";
import { breadcrumbs, faqPage, ORG_ID } from "@/lib/schema";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import ChapterList, { CourseBar, StartButton, type Item } from "./ChapterList";
import FinalTest from "./FinalTest";
import Lesson from "./Lesson";
import { WORDS } from "./words";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "./learn.css";

// The Python course pages. The English pages are under /courses/python and the Hindi ones under /hi/courses/python.
const MADE = "2026-12-23";
const itemsOf = (lang: Lang): Item[] => chapters(lang).map(({ n, slug, title, goal }) => ({ n, slug, title, goal }));
const abs = (p: string) => `${SITE_URL}${p}`;
const languages = (slug = "") => ({ "en-IN": courseHref("en", slug), "hi-IN": courseHref("hi", slug), "x-default": courseHref("en", slug) });

const HOME_META = {
  en: { title: "Free Python Course for Beginners with Certificate, in Hindi and English", description: "Learn Python from zero with 21 short chapters: 15-second videos, mind maps, simple theory and 210 questions in Hindi and English. Get a certificate from Lernvo AI." },
  hi: { title: "Free Python Course हिंदी में, Certificate के साथ", description: "Python सीखें हिंदी में, बिल्कुल शुरू से। 21 छोटे chapters, 15 सेकंड के video, mind map, आसान theory और 210 सवाल। अंत में Lernvo AI का certificate पाएँ।" },
};
const FAQ: Record<Lang, string[][]> = {
  en: [
    ["Is this Python course free?", "Yes. Chapters 1 to 3 open without an account. The other chapters open when you create a free account."],
    ["Can I learn Python in Hindi?", "Yes. Every video, lesson and question is available in both Hindi and English. You can switch the language at any time."],
    ["Do I need to know coding before I start?", "No. The course starts from the very first line of code and explains every word of the syntax in simple language."],
    ["How do I get the certificate?", "Finish all 21 chapters and get at least 16 of 21 questions right in the final test. Then type your name and download your Lernvo AI certificate."],
    ["How long does the course take?", "Most chapters take 15 to 20 minutes, so the full course takes about 6 to 7 hours. You can learn at your own speed."],
    ["Do I need to install Python?", "No. You can read, run code and answer questions in your browser on a phone or laptop."],
  ],
  hi: [
    ["क्या यह Python course free है?", "हाँ। Chapter 1 से 3 बिना account के खुलते हैं। बाकी chapters free account बनाने पर खुल जाते हैं।"],
    ["क्या मैं Python हिंदी में सीख सकता हूँ?", "हाँ। हर video, lesson और सवाल हिंदी और English दोनों में है। भाषा कभी भी बदल सकते हैं।"],
    ["क्या पहले से coding आनी चाहिए?", "नहीं। Course code की पहली line से शुरू होता है और syntax का हर शब्द आसान भाषा में समझाता है।"],
    ["Certificate कैसे मिलेगा?", "सभी 21 chapters पूरे करें और final test में 21 में से कम से कम 16 सवाल सही करें। फिर अपना नाम लिखकर Lernvo AI certificate download करें।"],
    ["Course में कितना समय लगता है?", "ज़्यादातर chapters में 15 से 20 मिनट लगते हैं, यानी पूरा course लगभग 6 से 7 घंटे का है। अपनी गति से सीखें।"],
    ["क्या Python install करना पड़ेगा?", "नहीं। Phone या laptop के browser में ही पढ़ सकते हैं, code चला सकते हैं और सवालों के जवाब दे सकते हैं।"],
  ],
};

export function homeMeta(lang: Lang): Metadata {
  const m = HOME_META[lang];
  const image = { url: posterOf("how-python-works", lang), width: 1280, height: 720, alt: m.title };
  return {
    title: m.title,
    description: m.description,
    keywords: ["Python course", "learn Python", "Python in Hindi", "Python course with certificate", "free Python course", "Python for beginners", "Python tutorial", "Python kaise sikhe", "Python MCQ", "Lernvo AI"],
    alternates: { canonical: courseHref(lang), languages: languages() },
    openGraph: { type: "website", url: courseHref(lang), title: m.title, description: m.description, locale: lang === "hi" ? "hi_IN" : "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [image.url] },
  };
}
export function chapterMeta(lang: Lang, slug: string): Metadata {
  const c = chapterBySlug(lang, slug);
  if (!c) return {};
  const name = c.title.replace(":", " –");
  const title = lang === "hi" ? `${/python/i.test(name) ? "" : "Python "}${name} (हिंदी में)` : `${/python/i.test(name) ? "" : "Python "}${name}`;
  const description = lang === "hi" ? `${c.goal} 15 सेकंड का video, mind map, आसान theory और 10 सवालों के साथ हिंदी में सीखें।` : `${c.goal} Learn it with a 15-second video, a mind map, simple theory and 10 questions with answers.`;
  const image = { url: posterOf(slug, lang), width: 1280, height: 720, alt: c.title };
  return {
    title,
    description,
    alternates: { canonical: courseHref(lang, slug), languages: languages(slug) },
    openGraph: { type: "article", url: courseHref(lang, slug), title, description, locale: lang === "hi" ? "hi_IN" : "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

function Switch({ lang, slug }: { lang: Lang; slug?: string }) {
  const to = (l: Lang) => courseHref(l, slug);
  return (
    <div className="lk-lang" role="group" aria-label="Language / भाषा">
      <Link href={to("en")} hrefLang="en" lang="en" aria-current={lang === "en" ? "true" : undefined}>English</Link>
      <Link href={to("hi")} hrefLang="hi" lang="hi" aria-current={lang === "hi" ? "true" : undefined}>हिन्दी</Link>
    </div>
  );
}
function Crumbs({ lang, last }: { lang: Lang; last?: string }) {
  const w = WORDS[lang];
  return (
    <nav aria-label="Breadcrumb" className="lk-crumbs">
      <Link href="/">{w.home}</Link><i>›</i><Link href="/courses">{w.courses}</Link><i>›</i>
      {last ? <><Link href={courseHref(lang)}>{w.python}</Link><i>›</i><span>{last}</span></> : <span>{w.python}</span>}
    </nav>
  );
}
const inLang = (lang: Lang) => (lang === "hi" ? "hi-IN" : "en-IN");

export async function CoursePage({ lang }: { lang: Lang }) {
  const { organization } = await getContent();
  const w = WORDS[lang];
  const items = itemsOf(lang);
  const m = HOME_META[lang];
  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            {
              "@type": "Course",
              "@id": `${abs(courseHref(lang))}#course`,
              name: m.title,
              description: m.description,
              url: abs(courseHref(lang)),
              image: abs(posterOf("how-python-works", lang)),
              provider: { "@id": ORG_ID },
              inLanguage: inLang(lang),
              availableLanguage: ["en", "hi"],
              educationalLevel: "Beginner",
              teaches: items.map((c) => c.title),
              educationalCredentialAwarded: "Certificate of completion from Lernvo AI",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "INR" },
              hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT7H" },
              syllabusSections: items.map((c) => ({ "@type": "Syllabus", name: c.title, description: c.goal })),
            },
            breadcrumbs([["Home", "/"], ["Courses", "/courses"], ["Python", courseHref(lang)]]),
            faqPage(FAQ[lang]),
          ],
        }}
      />
      <div className="lk" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} /><Switch lang={lang} /></div>
        <header className="lk-hero">
          <div>
            <h1>{w.h1}</h1>
            <p>{w.intro}</p>
            <StartButton items={items} lang={lang} />
            <small>{w.freeNote}</small>
          </div>
          <Link href={courseHref(lang, "how-python-works")} aria-label={w.start}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterOf("how-python-works", lang)} alt="" width={1280} height={720} fetchPriority="high" />
            <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></i>
          </Link>
        </header>
        <CourseBar lang={lang} />
        <section>
          <h2 className="lk-h2">{w.how}</h2>
          <ol className="lk-how">{w.hows.map(([t, d], i) => <li key={t}><i>{i + 1}</i><b>{t}</b><p>{d}</p></li>)}</ol>
        </section>
        <section>
          <h2 className="lk-h2">{w.learnT}</h2>
          <ChapterList items={items} lang={lang} wide />
        </section>
        <section className="lk-promise">
          <div><h2>{w.certT}</h2><p>{w.certP}</p></div>
          <Link className="lk-btn is-big is-light" href={courseHref(lang, "certificate")}>{w.certB}</Link>
        </section>
        <section>
          <h2 className="lk-h2">{w.faqT}</h2>
          <div className="lk-faq">{FAQ[lang].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </div>
    </PageShell>
  );
}

export async function ChapterPage({ lang, slug }: { lang: Lang; slug: string }) {
  const { organization } = await getContent();
  const c = chapterBySlug(lang, slug);
  if (!c) notFound();
  const w = WORDS[lang];
  const items = itemsOf(lang);
  const free = c.n <= FREE_CHAPTERS;
  const near = (n: number) => { const x = items[n - 1]; return x ? { slug: x.slug, title: x.title } : null; };
  const url = abs(courseHref(lang, slug));
  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            {
              "@type": "LearningResource",
              "@id": `${url}#lesson`,
              name: c.title,
              description: c.goal,
              url,
              inLanguage: inLang(lang),
              learningResourceType: "Lesson",
              educationalLevel: "Beginner",
              teaches: c.title,
              position: c.n,
              timeRequired: "PT20M",
              isPartOf: { "@type": "Course", "@id": `${abs(courseHref(lang))}#course`, name: HOME_META[lang].title, description: HOME_META[lang].description, provider: { "@id": ORG_ID } },
              isAccessibleForFree: free,
              ...(free ? {} : { hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".lk-gate" } }),
            },
            ...(free
              ? [{
                  "@type": "VideoObject",
                  name: c.title,
                  description: c.goal,
                  thumbnailUrl: abs(posterOf(slug, lang)),
                  contentUrl: abs(videoOf(slug, lang)),
                  uploadDate: `${MADE}T00:00:00+05:30`,
                  duration: "PT15S",
                  inLanguage: inLang(lang),
                  transcript: c.say.join(" "),
                  publisher: { "@id": ORG_ID },
                }]
              : []),
            breadcrumbs([["Home", "/"], ["Courses", "/courses"], ["Python", courseHref(lang)], [c.title, courseHref(lang, slug)]]),
          ],
        }}
      />
      <div className="lk" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} last={c.title} /><Switch lang={lang} slug={slug} /></div>
        <div className="lk-grid">
          <aside>
            <CourseBar lang={lang} />
            <details className="lk-menu"><summary>{w.menu}</summary><ChapterList items={items} lang={lang} current={slug} /></details>
            <div className="lk-side"><ChapterList items={items} lang={lang} current={slug} /></div>
          </aside>
          <article>
            <header className="lk-head">
              <p>{w.chapter} {c.n} / {CHAPTERS}</p>
              <h1>{c.title}</h1>
              <p>{c.goal}</p>
            </header>
            <Lesson key={`${slug}-${lang}`} c={c} lang={lang} prev={near(c.n - 1)} next={near(c.n + 1)} />
          </article>
        </div>
      </div>
    </PageShell>
  );
}

export function finalMeta(lang: Lang): Metadata {
  return { title: lang === "hi" ? "Python final test और certificate" : "Python final test and certificate", description: WORDS[lang].certP, alternates: { canonical: courseHref(lang, "certificate"), languages: languages("certificate") } };
}
export function FinalPage({ lang }: { lang: Lang }) {
  const w = WORDS[lang];
  return (
    <PageShell>
      <div className="lk is-narrow" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} last={w.finalT} /><Switch lang={lang} slug="certificate" /></div>
        <header className="lk-head"><h1>{w.finalT}</h1><p>{w.finalP}</p></header>
        <CourseBar lang={lang} />
        <FinalTest items={itemsOf(lang)} lang={lang} />
      </div>
    </PageShell>
  );
}
