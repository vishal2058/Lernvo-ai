import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import PageShell from "@/components/courses/PageShell";
import { chapterCount, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { chapterBySlug, chapters, videoSeconds, type Lang } from "@/lib/python-course";
import { courseHref, FREE_CHAPTERS, posterOf, videoOf } from "@/lib/python-course/info";
import { breadcrumbs, faqPage, ORG_ID } from "@/lib/schema";
import { getContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import ChapterList, { CourseBar, StartButton, type Item } from "./ChapterList";
import FinalTest from "./FinalTest";
import Lesson from "./Lesson";
import { wordsOf } from "./words";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "./learn.css";

// The pages of every course with lessons. The English pages are under /courses/python and the Hindi ones under /hi/courses/python.
const itemsOf = (lang: Lang, course: CourseId): Item[] => chapters(lang, course).map(({ n, slug, title, goal }) => ({ n, slug, title, goal }));
const abs = (p: string) => `${SITE_URL}${p}`;
const languages = (course: CourseId, slug = "") => ({ "en-IN": courseHref("en", slug, course), "hi-IN": courseHref("hi", slug, course), "x-default": courseHref("en", slug, course) });

type Words = { meta: Record<Lang, { title: string; description: string }>; faq: Record<Lang, string[][]>; keywords: string[]; load: string; made: string };
const PAGES: Record<CourseId, Words> = {
  python: {
    made: "2026-12-23",
    load: "PT7H",
    keywords: ["Python course", "learn Python", "Python in Hindi", "Python course with certificate", "free Python course", "Python for beginners", "Python tutorial", "Python kaise sikhe", "Python MCQ", "Lernvo AI"],
    meta: {
  en: { title: "Free Python Course for Beginners with Certificate, in Hindi and English", description: "Learn Python from zero with 21 short chapters: 15-second videos, mind maps, simple theory and 210 questions in Hindi and English. Get a certificate from Lernvo AI." },
  hi: { title: "Free Python Course हिंदी में, Certificate के साथ", description: "Python सीखें हिंदी में, बिल्कुल शुरू से। 21 छोटे chapters, 15 सेकंड के video, mind map, आसान theory और 210 सवाल। अंत में Lernvo AI का certificate पाएँ।" },
},
    faq: {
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
},
  },
  "ai-fundamentals": {
    made: "2026-12-26",
    load: "PT3H",
    keywords: ["AI fundamentals", "AI course for beginners", "learn AI", "AI course in Hindi", "free AI course with certificate", "what is AI", "machine learning basics", "generative AI basics", "AI MCQ", "Lernvo AI"],
    meta: {
      en: { title: "Free AI Fundamentals Course for Beginners with Certificate, in Hindi and English", description: "Understand AI without coding: 12 short chapters with animated videos, simple notes, mind maps and 120 questions in Hindi and English. Get a certificate from Lernvo AI." },
      hi: { title: "Free AI Fundamentals Course हिंदी में, Certificate के साथ", description: "बिना coding के AI समझें। 12 छोटे chapters, animated video, आसान notes, mind map और 120 सवाल। अंत में Lernvo AI का certificate पाएँ।" },
    },
    faq: {
      en: [
        ["Is this AI course free?", "Yes. Chapters 1 to 3 open without an account. The other chapters open when you create a free account."],
        ["Do I need coding or maths?", "No. Everything is explained in simple words, animations and examples from daily life. A few questions need only basic arithmetic."],
        ["What will I understand at the end?", "What AI, machine learning, deep learning and generative AI are, how a model learns from data, how chatbots write, why AI makes mistakes, and how to use it well and safely."],
        ["Can I learn it in Hindi?", "Yes. Every video, note and question is available in both Hindi and English. You can switch the language at any time."],
        ["How do I get the certificate?", "Finish all 12 chapters and get at least 9 of 12 questions right in the final test. Then type your name and download your Lernvo AI certificate."],
        ["What should I learn after this?", "Python. With Python you can build with the ideas from this course. Our Python course is also free, in Hindi and English."],
      ],
      hi: [
        ["क्या यह AI course free है?", "हाँ। Chapter 1 से 3 बिना account के खुलते हैं। बाकी chapters free account बनाने पर खुल जाते हैं।"],
        ["क्या coding या गणित आना चाहिए?", "नहीं। सब कुछ आसान शब्दों, animation और रोज़ के examples से समझाया गया है। कुछ सवालों में सिर्फ़ जोड़-घटाव जैसा गणित है।"],
        ["अंत में मुझे क्या समझ आएगा?", "AI, machine learning, deep learning और generative AI क्या हैं, model data से कैसे सीखता है, chatbot कैसे लिखता है, AI गलती क्यों करता है, और उसे सही और सुरक्षित कैसे इस्तेमाल करें।"],
        ["क्या इसे हिंदी में सीख सकते हैं?", "हाँ। हर video, notes और सवाल हिंदी और English दोनों में है। भाषा कभी भी बदल सकते हैं।"],
        ["Certificate कैसे मिलेगा?", "सभी 12 chapters पूरे करें और final test में 12 में से कम से कम 9 सवाल सही करें। फिर अपना नाम लिखकर Lernvo AI certificate download करें।"],
        ["इसके बाद क्या सीखें?", "Python। Python से आप इस course के ideas को खुद बना सकते हैं। हमारा Python course भी free है, हिंदी और English में।"],
      ],
    },
  },
  "prompt-engineering": {
    made: "2026-12-26",
    load: "PT3H",
    keywords: ["prompt engineering course", "prompt engineering for beginners", "prompt engineering in Hindi", "free prompt engineering course with certificate", "how to write a prompt", "few-shot prompting", "prompt chaining", "prompt injection", "prompt engineering MCQ", "Lernvo AI"],
    meta: {
      en: { title: "Free Prompt Engineering Course with Certificate, in Hindi and English", description: "Learn to write prompts that work: 12 short chapters with animated videos, simple notes, mind maps and 120 questions in Hindi and English. Get a certificate from Lernvo AI." },
      hi: { title: "Free Prompt Engineering Course हिंदी में, Certificate के साथ", description: "काम के prompt लिखना सीखें। 12 छोटे chapters, animated video, आसान notes, mind map और 120 सवाल। अंत में Lernvo AI का certificate पाएँ।" },
    },
    faq: {
      en: [
        ["Is this prompt engineering course free?", "Yes. Chapters 1 to 3 open without an account. The other chapters open when you create a free account."],
        ["Do I need coding?", "No. You write prompts in plain English or Hindi. Two chapters mention formats that programs use, and they are explained in simple words."],
        ["Which AI tool do I need?", "Any AI chat tool will do. The course teaches habits that work in all of them, not the buttons of one tool."],
        ["What will I be able to do at the end?", "Write clear prompts with context, format and examples, break big work into steps, reduce made-up answers, test a prompt, and keep private data out of it."],
        ["Can I learn it in Hindi?", "Yes. Every video, note and question is available in both Hindi and English. You can switch the language at any time."],
        ["How do I get the certificate?", "Finish all 12 chapters and get at least 9 of 12 questions right in the final test. Then type your name and download your Lernvo AI certificate."],
      ],
      hi: [
        ["क्या यह prompt engineering course free है?", "हाँ। Chapter 1 से 3 बिना account के खुलते हैं। बाकी chapters free account बनाने पर खुल जाते हैं।"],
        ["क्या coding आनी चाहिए?", "नहीं। Prompt सीधी हिंदी या English में लिखे जाते हैं। दो chapters में program वाले format की बात है, और वह भी आसान शब्दों में समझाई गई है।"],
        ["कौन सा AI tool चाहिए?", "कोई भी AI chat tool चलेगा। Course ऐसी आदतें सिखाता है जो सब में काम आती हैं, किसी एक tool के buttons नहीं।"],
        ["अंत में मैं क्या कर पाऊँगा?", "Context, format और examples के साथ साफ़ prompt लिखना, बड़े काम को steps में बाँटना, मनगढ़ंत जवाब कम करना, prompt को test करना, और private data को बचाना।"],
        ["क्या इसे हिंदी में सीख सकते हैं?", "हाँ। हर video, notes और सवाल हिंदी और English दोनों में है। भाषा कभी भी बदल सकते हैं।"],
        ["Certificate कैसे मिलेगा?", "सभी 12 chapters पूरे करें और final test में 12 में से कम से कम 9 सवाल सही करें। फिर अपना नाम लिखकर Lernvo AI certificate download करें।"],
      ],
    },
  },
};

export function homeMeta(lang: Lang, course: CourseId): Metadata {
  const m = PAGES[course].meta[lang];
  const first = LESSONS[course].slugs[0];
  const image = { url: posterOf(first, lang, course), width: 1280, height: 720, alt: m.title };
  return {
    title: m.title,
    description: m.description,
    keywords: PAGES[course].keywords,
    alternates: { canonical: courseHref(lang, "", course), languages: languages(course) },
    openGraph: { type: "website", url: courseHref(lang, "", course), title: m.title, description: m.description, locale: lang === "hi" ? "hi_IN" : "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title: m.title, description: m.description, images: [image.url] },
  };
}
export function chapterMeta(lang: Lang, slug: string, course: CourseId): Metadata {
  const c = chapterBySlug(lang, slug, course);
  if (!c) return {};
  const name = c.title.replace(":", " –");
  const subject = course === "python" ? (/python/i.test(name) ? "" : "Python ") : "";
  const tail = course === "python" ? "" : `: ${LESSONS[course].name}`;
  const title = lang === "hi" ? `${subject}${name}${tail} (हिंदी में)` : `${subject}${name}${tail}`;
  const secs = videoSeconds(slug, lang);
  const theory = LESSONS[course].code ? ["simple theory", "आसान theory"] : ["simple notes", "आसान notes"];
  const description = lang === "hi" ? `${c.goal} ${secs} सेकंड का video, mind map, ${theory[1]} और 10 सवालों के साथ हिंदी में सीखें।` : `${c.goal} Learn it with ${secs === 18 ? "an" : "a"} ${secs}-second video, a mind map, ${theory[0]} and 10 questions with answers.`;
  const image = { url: posterOf(slug, lang, course), width: 1280, height: 720, alt: c.title };
  return {
    title,
    description,
    alternates: { canonical: courseHref(lang, slug, course), languages: languages(course, slug) },
    openGraph: { type: "article", url: courseHref(lang, slug, course), title, description, locale: lang === "hi" ? "hi_IN" : "en_IN", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

function Switch({ lang, course, slug }: { lang: Lang; course: CourseId; slug?: string }) {
  const to = (l: Lang) => courseHref(l, slug, course);
  return (
    <div className="lk-lang" role="group" aria-label="Language / भाषा">
      <Link href={to("en")} hrefLang="en" lang="en" aria-current={lang === "en" ? "true" : undefined}>English</Link>
      <Link href={to("hi")} hrefLang="hi" lang="hi" aria-current={lang === "hi" ? "true" : undefined}>हिन्दी</Link>
    </div>
  );
}
function Crumbs({ lang, course, last }: { lang: Lang; course: CourseId; last?: string }) {
  const w = wordsOf(lang, course);
  return (
    <nav aria-label="Breadcrumb" className="lk-crumbs">
      <Link href="/">{w.home}</Link><i>›</i><Link href="/courses">{w.courses}</Link><i>›</i>
      {last ? <><Link href={courseHref(lang, "", course)}>{w.python}</Link><i>›</i><span>{last}</span></> : <span>{w.python}</span>}
    </nav>
  );
}
const inLang = (lang: Lang) => (lang === "hi" ? "hi-IN" : "en-IN");

export async function CoursePage({ lang, course }: { lang: Lang; course: CourseId }) {
  const { organization } = await getContent();
  const w = wordsOf(lang, course);
  const items = itemsOf(lang, course);
  const { meta, faq, load } = PAGES[course];
  const m = meta[lang];
  const first = LESSONS[course].slugs[0];
  return (
    <PageShell>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            organization,
            {
              "@type": "Course",
              "@id": `${abs(courseHref(lang, "", course))}#course`,
              name: m.title,
              description: m.description,
              url: abs(courseHref(lang, "", course)),
              image: abs(posterOf(first, lang, course)),
              provider: { "@id": ORG_ID },
              inLanguage: inLang(lang),
              availableLanguage: ["en", "hi"],
              educationalLevel: "Beginner",
              teaches: items.map((c) => c.title),
              educationalCredentialAwarded: "Certificate of completion from Lernvo AI",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "INR" },
              hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: load },
              syllabusSections: items.map((c) => ({ "@type": "Syllabus", name: c.title, description: c.goal })),
            },
            breadcrumbs([["Home", "/"], ["Courses", "/courses"], [LESSONS[course].name, courseHref(lang, "", course)]]),
            faqPage(faq[lang]),
          ],
        }}
      />
      <div className="lk" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} course={course} /><Switch lang={lang} course={course} /></div>
        <header className="lk-hero">
          <div>
            <h1>{w.h1}</h1>
            <p>{w.intro}</p>
            <StartButton items={items} lang={lang} course={course} />
            <small>{w.freeNote}</small>
          </div>
          <Link href={courseHref(lang, first, course)} aria-label={w.start}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterOf(first, lang, course)} alt="" width={1280} height={720} fetchPriority="high" />
            <i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg></i>
          </Link>
        </header>
        <CourseBar lang={lang} course={course} />
        <section>
          <h2 className="lk-h2">{w.how}</h2>
          <ol className="lk-how">{w.hows.map(([t, d], i) => <li key={t}><i>{i + 1}</i><b>{t}</b><p>{d}</p></li>)}</ol>
        </section>
        <section>
          <h2 className="lk-h2">{w.learnT}</h2>
          <ChapterList items={items} lang={lang} course={course} wide />
        </section>
        <section className="lk-promise">
          <div><h2>{w.certT}</h2><p>{w.certP}</p></div>
          <Link className="lk-btn is-big is-light" href={courseHref(lang, "certificate", course)}>{w.certB}</Link>
        </section>
        <section>
          <h2 className="lk-h2">{w.faqT}</h2>
          <div className="lk-faq">{faq[lang].map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      </div>
    </PageShell>
  );
}

export async function ChapterPage({ lang, slug, course }: { lang: Lang; slug: string; course: CourseId }) {
  const { organization } = await getContent();
  const c = chapterBySlug(lang, slug, course);
  if (!c) notFound();
  const w = wordsOf(lang, course);
  const items = itemsOf(lang, course);
  const free = c.n <= FREE_CHAPTERS;
  const m = PAGES[course].meta[lang];
  const seconds = videoSeconds(slug, lang);
  const near = (n: number) => { const x = items[n - 1]; return x ? { slug: x.slug, title: x.title } : null; };
  const url = abs(courseHref(lang, slug, course));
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
              isPartOf: { "@type": "Course", "@id": `${abs(courseHref(lang, "", course))}#course`, name: m.title, description: m.description, provider: { "@id": ORG_ID } },
              isAccessibleForFree: free,
              ...(free ? {} : { hasPart: { "@type": "WebPageElement", isAccessibleForFree: false, cssSelector: ".lk-gate" } }),
            },
            ...(free
              ? [{
                  "@type": "VideoObject",
                  name: c.title,
                  description: c.goal,
                  thumbnailUrl: abs(posterOf(slug, lang, course)),
                  contentUrl: abs(videoOf(slug, lang, course)),
                  uploadDate: `${PAGES[course].made}T00:00:00+05:30`,
                  duration: `PT${seconds}S`,
                  inLanguage: inLang(lang),
                  transcript: c.say.join(" "),
                  publisher: { "@id": ORG_ID },
                }]
              : []),
            breadcrumbs([["Home", "/"], ["Courses", "/courses"], [LESSONS[course].name, courseHref(lang, "", course)], [c.title, courseHref(lang, slug, course)]]),
          ],
        }}
      />
      <div className="lk is-lesson" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} course={course} last={c.title} /><Switch lang={lang} course={course} slug={slug} /></div>
        <div className="lk-grid">
          <aside>
            <CourseBar lang={lang} course={course} />
            <details className="lk-menu"><summary>{w.menu}</summary><ChapterList items={items} lang={lang} course={course} current={slug} /></details>
            <div className="lk-side"><ChapterList items={items} lang={lang} course={course} current={slug} /></div>
          </aside>
          <article>
            <header className="lk-head">
              <p>{w.chapter} {c.n} / {chapterCount(course)}</p>
              <h1>{c.title}</h1>
              <p>{c.goal}</p>
            </header>
            <Lesson key={`${slug}-${lang}`} c={c} lang={lang} course={course} seconds={seconds} prev={near(c.n - 1)} next={near(c.n + 1)} />
          </article>
        </div>
      </div>
    </PageShell>
  );
}

export function finalMeta(lang: Lang, course: CourseId): Metadata {
  const { name } = LESSONS[course];
  return { title: lang === "hi" ? `${name} final test और certificate` : `${name} final test and certificate`, description: wordsOf(lang, course).certP, alternates: { canonical: courseHref(lang, "certificate", course), languages: languages(course, "certificate") } };
}
export function FinalPage({ lang, course }: { lang: Lang; course: CourseId }) {
  const w = wordsOf(lang, course);
  return (
    <PageShell>
      <div className="lk is-narrow" lang={lang}>
        <div className="lk-top"><Crumbs lang={lang} course={course} last={w.finalT} /><Switch lang={lang} course={course} slug="certificate" /></div>
        <header className="lk-head"><h1>{w.finalT}</h1><p>{w.finalP}</p></header>
        <CourseBar lang={lang} course={course} />
        <FinalTest items={itemsOf(lang, course)} lang={lang} course={course} />
      </div>
    </PageShell>
  );
}
