// The courses with their own lessons on this website: videos, notes, questions, a final test and a certificate.
// Small facts only, so pages and the dashboard stay light. Add a course here once its lessons exist.
export type CourseId = "python" | "ai-fundamentals" | "prompt-engineering";
type Info = {
  name: string;
  slugs: string[];
  /** right answers needed in the final test, which has one question from each chapter */
  pass: number;
  /** the lessons show Python code */
  code: boolean;
  /** middle part of a certificate number, and what is printed on it */
  mark: string;
  title: string;
  logo: string;
};

export const LESSONS: Record<CourseId, Info> = {
  python: {
    name: "Python",
    slugs: ["how-python-works", "variables", "data-types", "operators", "strings", "user-input", "if-else", "while-loop", "for-loop", "lists", "tuples-and-sets", "dictionaries", "functions", "function-arguments", "list-comprehensions", "error-handling", "files", "modules", "classes", "inheritance", "generators-and-decorators"],
    pass: 16,
    code: true,
    mark: "PY",
    title: "Python Programming Course",
    logo: "/courses/python.svg",
  },
  "ai-fundamentals": {
    name: "AI Fundamentals",
    slugs: ["what-is-ai", "ai-around-you", "ai-ml-deep-learning", "data", "how-machines-learn", "three-ways-to-learn", "neural-networks", "testing-a-model", "language-models", "generative-ai", "when-ai-is-wrong", "use-ai-well"],
    pass: 9,
    code: false,
    mark: "AF",
    title: "AI Fundamentals Course",
    logo: "/logo-mark.png",
  },
  "prompt-engineering": {
    name: "Prompt Engineering",
    slugs: ["what-is-a-prompt", "clear-instructions", "give-context", "output-format", "teach-with-examples", "role-and-tone", "organise-a-long-prompt", "work-in-steps", "improve-the-answer", "answers-you-can-trust", "test-your-prompts", "safe-reusable-prompts"],
    pass: 9,
    code: false,
    mark: "PE",
    title: "Prompt Engineering Course",
    logo: "/logo-mark.png",
  },
};
export const COURSE_IDS = Object.keys(LESSONS) as CourseId[];
export const isLessonCourse = (id: unknown): id is CourseId => typeof id === "string" && Object.hasOwn(LESSONS, id);
export const chapterCount = (id: CourseId) => LESSONS[id].slugs.length;
/** Which course a chapter belongs to. Every chapter address is used only once. */
export const courseOfChapter = (slug: string) => COURSE_IDS.find((id) => LESSONS[id].slugs.includes(slug)) ?? "python";
/** Which course a certificate number is for. */
export const courseOfNumber = (number: string) => COURSE_IDS.find((id) => number.startsWith(`LA-${LESSONS[id].mark}-`)) ?? "python";
