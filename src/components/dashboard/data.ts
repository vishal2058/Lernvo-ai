// Fixed content of the student dashboard: its screens, the side menu, the tools and the roadmap.
// The course list comes from the admin panel and the learner's own numbers from src/lib/study.ts.
import type { IconName } from "./icons";

export const PREFIX = "#view-";

/** Things that open in a window. */
export type Tool = "focus" | "notes";
export const TOOL_NAMES: Record<Tool, string> = { focus: "Focus timer", notes: "Notes" };

/** The open screen is kept in the address (#view-practice/python), so the Back button works. */
export const VIEWS = {
  home: "Home",
  catalog: "My courses",
  practice: "Practice",
  progress: "My report",
  profile: "Profile and settings",
  tests: "Tests",
  assignments: "Assignments",
  projects: "Projects",
  certificates: "Certificates",
  workshops: "Workshops",
  community: "Community",
} as const;
export type View = keyof typeof VIEWS;

/** Addresses from the older dashboard still open the right screen. */
export const OLD_VIEWS: Record<string, View> = { tasks: "progress", path: "progress", courses: "catalog" };

/** The bar at the bottom of the phone. */
export const TABS: { id: View; label: string; icon: IconName }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "catalog", label: "Courses", icon: "cap" },
  { id: "practice", label: "Practice", icon: "code" },
  { id: "progress", label: "Report", icon: "bars" },
  { id: "profile", label: "Profile", icon: "user" },
];

/** The side menu, in groups. */
export const MENU: { title: string; items: { id: View; label: string; icon: IconName }[] }[] = [
  {
    title: "Learn",
    items: [
      { id: "home", label: "Home", icon: "grid" },
      { id: "catalog", label: "My courses", icon: "cap" },
      { id: "practice", label: "Practice", icon: "code" },
      { id: "tests", label: "Tests", icon: "clipcheck" },
      { id: "assignments", label: "Assignments", icon: "clipboard" },
      { id: "projects", label: "Projects", icon: "briefcase" },
    ],
  },
  {
    title: "My growth",
    items: [
      { id: "progress", label: "My report", icon: "bars" },
      { id: "certificates", label: "Certificates", icon: "award" },
      { id: "workshops", label: "Workshops", icon: "users" },
      { id: "community", label: "Community", icon: "badge" },
    ],
  },
];

/** The six big buttons on the first screen. `pic` is a picture in /public/dashboard. */
export const TILES: { id: View; label: string; pic: string }[] = [
  { id: "catalog", label: "My Courses", pic: "courses" },
  { id: "tests", label: "Tests", pic: "tests" },
  { id: "assignments", label: "Assignments", pic: "assignments" },
  { id: "practice", label: "Practice", pic: "practice" },
  { id: "projects", label: "Projects", pic: "projects" },
  { id: "certificates", label: "Certificates", pic: "certificates" },
];

/** The order we recommend, by course id. A course that is not in the list any more is left out. */
export const PATH = ["python", "ai-fundamentals", "prompt-engineering", "data-science", "machine-learning", "generative-ai", "ai-agents", "quantum-ai"];
