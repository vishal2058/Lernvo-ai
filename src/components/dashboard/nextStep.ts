import { chapterCount, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { courseHref, posterOf, SECTIONS } from "@/lib/python-course/info";
import { certOf, coursePercent, lessonPercent, XP, type Study } from "@/lib/study";

/** What the dashboard needs to know about a chapter. */
export type ChapterInfo = { slug: string; title: string; goal: string };
export type Step = { label: string; done: boolean };

const QUIZ = 10;
const short = (title: string) => title.split(":")[0];

/** The one thing to do next in a course, and why it is close. */
export function nextStep(study: Pick<Study, "lessons" | "cert" | "certs">, course: CourseId, chapters: ChapterInfo[]) {
  const { name } = LESSONS[course];
  const count = chapterCount(course);
  const at = chapters.findIndex((c) => !study.lessons[c.slug]?.done);
  const all = chapters.map((c) => lessonPercent(study.lessons[c.slug]));
  const percent = coursePercent(study.lessons, course);

  if (at < 0) {
    const done = !!certOf(study, course);
    return {
      kicker: done ? `${name} course finished` : `All ${count} chapters done`,
      title: done ? "Your certificate is ready" : "Final test",
      goal: done ? "Open it, download it and share it." : "Pass it and your certificate is yours.",
      nudge: done ? "Well done. Choose your next course below." : "One last step to your certificate.",
      button: done ? "Open my certificate" : "Start the final test",
      href: courseHref("en", "certificate", course),
      poster: posterOf(chapters[chapters.length - 1].slug, "en", course),
      steps: [] as Step[],
      after: [] as (ChapterInfo & { n: number })[],
      all,
      percent,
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
    kicker: `Chapter ${n} of ${count}`,
    title: short(c.title),
    goal: c.goal,
    nudge: {
      watch: at ? `${at} ${at === 1 ? "chapter" : "chapters"} done. This one starts with a short video.` : "Start with a short video. No setup needed.",
      learn: `You have begun. ${left} short ${left === 1 ? "part" : "parts"} to read, then the questions.`,
      quiz: `One more step: ${QUIZ} questions finish this chapter. +${XP.chapter} XP`,
    }[part],
    button: `${begun ? "Continue" : "Begin"} chapter ${n}`,
    href: `${courseHref("en", c.slug, course)}${begun ? `#${part}` : ""}`,
    poster: posterOf(c.slug, "en", course),
    steps: [
      { label: "Watch the video", done: !!l?.video },
      { label: read ? `Read ${read} of ${SECTIONS} parts` : `Read ${SECTIONS} short parts`, done: read >= SECTIONS },
      { label: `Answer ${QUIZ} questions`, done: false },
    ],
    after: chapters.slice(at + 1, at + 4).map((x, i) => ({ ...x, title: short(x.title), n: n + 1 + i })),
    all,
    percent,
  };
}
export type NextStep = ReturnType<typeof nextStep>;
