import { CHAPTERS, courseHref, posterOf, SECTIONS } from "@/lib/python-course/info";
import { lessonPercent, XP, type Study } from "@/lib/study";

/** What the dashboard needs to know about a chapter. */
export type ChapterInfo = { slug: string; title: string; goal: string };
export type Step = { label: string; done: boolean };

const QUIZ = 10;
const short = (title: string) => title.split(":")[0];

/** The one thing to do next in the Python course, and why it is close. */
export function nextStep(study: Pick<Study, "lessons" | "cert">, chapters: ChapterInfo[]) {
  const at = chapters.findIndex((c) => !study.lessons[c.slug]?.done);
  const all = chapters.map((c) => lessonPercent(study.lessons[c.slug]));
  const course = Math.round(all.reduce((n, p) => n + p, 0) / CHAPTERS);

  if (at < 0) {
    const done = !!study.cert;
    return {
      kicker: done ? "Python course finished" : `All ${CHAPTERS} chapters done`,
      title: done ? "Your certificate is ready" : "Final test",
      goal: done ? "Open it, download it and share it." : "Pass it and your certificate is yours.",
      nudge: done ? "Next, save the AI course you want to learn after Python." : "One last step to your certificate.",
      button: done ? "Open my certificate" : "Start the final test",
      href: `${courseHref("en")}/certificate`,
      poster: posterOf(chapters[chapters.length - 1].slug, "en"),
      steps: [] as Step[],
      after: [] as (ChapterInfo & { n: number })[],
      all,
      course,
    };
  }

  const c = chapters[at];
  const l = study.lessons[c.slug];
  const read = Math.min(SECTIONS, l?.clear?.length ?? 0);
  const begun = !!l?.video || read > 0;
  const part = !l?.video ? "watch" : read < SECTIONS ? "learn" : "quiz";
  const left = SECTIONS - read;
  const n = at + 1;
  return {
    kicker: `Chapter ${n} of ${CHAPTERS}`,
    title: short(c.title),
    goal: c.goal,
    nudge: {
      watch: at ? `${at} ${at === 1 ? "chapter" : "chapters"} done. This one starts with a 15-second video.` : "Start with a 15-second video. No setup needed.",
      learn: `You have begun. ${left} short ${left === 1 ? "part" : "parts"} to read, then the questions.`,
      quiz: `One more step: ${QUIZ} questions finish this chapter. +${XP.chapter} XP`,
    }[part],
    button: `${begun ? "Continue" : "Begin"} chapter ${n}`,
    href: `${courseHref("en", c.slug)}${begun ? `#${part}` : ""}`,
    poster: posterOf(c.slug, "en"),
    steps: [
      { label: "Watch the video", done: !!l?.video },
      { label: read ? `Read ${read} of ${SECTIONS} parts` : `Read ${SECTIONS} short parts`, done: read >= SECTIONS },
      { label: `Answer ${QUIZ} questions`, done: false },
    ],
    after: chapters.slice(at + 1, at + 4).map((x, i) => ({ ...x, title: short(x.title), n: n + 1 + i })),
    all,
    course,
  };
}
export type NextStep = ReturnType<typeof nextStep>;
