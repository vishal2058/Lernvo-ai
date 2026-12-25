// What a course is. The list itself comes from the admin panel: getContent() on the server, useSite() in the browser.

export type Course = {
  id: string;
  name: string;
  /** file in /public/courses, without .svg. Courses without one show `image`, or `short`. */
  icon?: string;
  image?: string;
  short: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  topics: string[];
  group: string;
  status: "open" | "soon";
};

/** Only courses with lessons go to Google. A "coming soon" page is thin, and many thin pages pull the whole site down. */
export const inGoogle = (c: Course) => c.status === "open";
export const statusText = (c: Course) => (c.status === "open" ? "Open now" : "Coming soon");
