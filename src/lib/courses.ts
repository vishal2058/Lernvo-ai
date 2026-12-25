// Every course on Lernvo AI, in the order they are shown. The list comes from the admin panel (content/courses.json);
// courses-list.json is the same list without the lessons, so the browser does not download them all.
import list from "../../content/courses-list.json";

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

export const COURSES = list as Course[];
export const COURSE_GROUPS = [...new Set(COURSES.map((c) => c.group))];
export const courseById = (id: string) => COURSES.find((c) => c.id === id);
/** Only courses with lessons go to Google. A "coming soon" page is thin, and many thin pages pull the whole site down. */
export const inGoogle = (c: Course) => c.status === "open";
export const statusText = (c: Course) => (c.status === "open" ? "Open now" : "Coming soon");
