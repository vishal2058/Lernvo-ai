// Sample content for the student dashboard.
// Every number on the page comes from this file. Replace these constants with
// Firestore reads (same shapes) once student progress is being saved.
import type { IconName } from "./icons";

export type Tone = "blue" | "purple" | "green" | "orange" | "teal";

/** Shows the "sample data" note. Set to false once the numbers are real. */
export const IS_SAMPLE = true;

export const BRAND = { name: "Lernvo AI", tagline: "Learn • Build • Launch" };

export type NavItem = {
  label: string;
  icon: IconName;
  /** id of a section on the dashboard */
  target?: string;
  /** another page */
  href?: string;
  children?: { label: string; href: string }[];
};

export const NAV: NavItem[] = [
  { label: "Dashboard", icon: "home", target: "top" },
  { label: "My Courses", icon: "cap", target: "courses" },
  { label: "Learning Paths", icon: "path", target: "path" },
  { label: "Projects", icon: "briefcase", target: "projects" },
  { label: "Assessments", icon: "clipcheck", target: "tasks" },
  { label: "Certificates", icon: "shield", target: "certificates" },
  {
    label: "Resources",
    icon: "book",
    children: [
      { label: "Lernvo Racer", href: "/play" },
      { label: "Drone Sniper", href: "/play/sniper" },
      { label: "FAQ", href: "/#faq" },
    ],
  },
  { label: "Community", icon: "users", target: "community" },
  { label: "Internships", icon: "badge", href: "/#careers" },
  { label: "Hackers Lobby", icon: "terminal", target: "lobby" },
  {
    label: "Career Hub",
    icon: "briefcase",
    children: [
      { label: "Careers", href: "/#careers" },
      { label: "For Business", href: "/#business" },
    ],
  },
];

export const LEVEL = { title: "AI/ML Learner", level: 4, xp: 2840, next: 4000 };

export const STATS: { value: number; label: [string, string]; icon: IconName; tone: Tone }[] = [
  { value: 12, label: ["Courses", "Enrolled"], icon: "play", tone: "blue" },
  { value: 5, label: ["Projects", "Completed"], icon: "code", tone: "purple" },
  { value: 3, label: ["Certificates", "Earned"], icon: "award", tone: "orange" },
  { value: 28, label: ["Day", "Streak"], icon: "flame", tone: "orange" },
];

export const CURRENT = { course: "Python for Data Science", module: "Module 4: Functions & Modules", done: 62 };

export const PROGRESS = {
  overall: 72,
  summary: "8 of 11 Modules Completed",
  parts: [
    { label: "Courses", value: 67, icon: "play", tone: "blue" },
    { label: "Projects", value: 80, icon: "code", tone: "purple" },
    { label: "Assessments", value: 75, icon: "clipcheck", tone: "green" },
    { label: "Skills", value: 70, icon: "bars", tone: "orange" },
  ] as { label: string; value: number; icon: IconName; tone: Tone }[],
};

export const STREAK = {
  days: 28,
  week: [
    ["Mon", true],
    ["Tue", true],
    ["Wed", true],
    ["Thu", true],
    ["Fri", true],
    ["Sat", true],
    ["Sun", false],
  ] as [string, boolean][],
};

export const RECOMMENDED: {
  title: [string, string];
  level: "Beginner" | "Intermediate";
  icon?: IconName;
  image?: string;
  tone: Tone;
  levelTone: Tone;
}[] = [
  { title: ["Machine Learning", "Fundamentals"], level: "Beginner", icon: "brain", tone: "purple", levelTone: "green" },
  { title: ["FastAPI for", "AI Applications"], level: "Intermediate", icon: "bolt", tone: "green", levelTone: "orange" },
  { title: ["Generative AI", "with LLMs"], level: "Intermediate", icon: "neural", tone: "purple", levelTone: "purple" },
  { title: ["Docker &", "Deployment"], level: "Intermediate", image: "/dashboard/docker.svg", tone: "blue", levelTone: "blue" },
];

export const PATH = {
  name: "AI/ML Engineer Path",
  steps: [
    { label: "Python", state: "done" },
    { label: "ML", state: "done" },
    { label: "Deep Learning", state: "current" },
    { label: "Generative AI", state: "todo" },
    { label: "Deployment", state: "todo" },
  ] as { label: string; state: "done" | "current" | "todo" }[],
};

export const TASKS: { title: string; when: string; icon: IconName; tone: Tone }[] = [
  { title: "Python Assignment – Module 4", when: "Due Tomorrow, 11:59 PM", icon: "clipboard", tone: "purple" },
  { title: "Machine Learning Quiz", when: "Due 24 Dec, 6:00 PM", icon: "quiz", tone: "green" },
  { title: "Live Session: LLMs & RAG", when: "25 Dec, 7:00 PM", icon: "video", tone: "purple" },
];

export const SKILLS: { label: string; value: number; icon?: IconName; image?: string; tone: Tone; iconTone: Tone }[] = [
  { label: "Python", value: 85, image: "/dashboard/python.svg", tone: "green", iconTone: "blue" },
  { label: "Machine Learning", value: 70, icon: "brain", tone: "blue", iconTone: "purple" },
  { label: "Data Analysis", value: 78, icon: "bars", tone: "purple", iconTone: "purple" },
  { label: "Deployment", value: 60, icon: "cloud", tone: "orange", iconTone: "blue" },
];

export const CERTIFICATES = { count: 3, latest: "Python for Data Science" };
export const PROJECT = { title: "AI Study Assistant", stack: "(Using LLM + FastAPI)" };
export const COMMUNITY = { invite: "Join the group" };
export const MILESTONE = { value: 60 };

export const EXPLORE: { label: string; icon: IconName; tone: Tone; target?: string; href?: string }[] = [
  { label: "Browse Courses", icon: "play", tone: "blue", target: "courses" },
  { label: "Join a Project", icon: "code", tone: "blue", target: "projects" },
  { label: "Get Certified", icon: "award", tone: "purple", target: "certificates" },
  { label: "Find Internships", icon: "briefcase", tone: "orange", href: "/#careers" },
];

/**
 * The coding game students play after finishing a course.
 * The game itself is not built yet; this only describes it.
 */
export const LOBBY = {
  name: "Hackers Lobby",
  line: "Solve Python, get certified",
  steps: [
    ["Finish your course", "Complete Python for Data Science."],
    ["Enter the lobby", "Solve Python challenges as a game."],
    ["Get your certificate", "Clear the lobby to earn it."],
  ] as [string, string][],
};

/** Shortcuts on the phone home screen. */
export const TILES: { label: string; icon: IconName; tone: Tone; target?: string; href?: string }[] = [
  { label: "Progress", icon: "target", tone: "blue", target: "progress" },
  { label: "My Path", icon: "pin", tone: "teal", target: "path" },
  { label: "Projects", icon: "code", tone: "purple", target: "projects" },
  { label: "Skills", icon: "bars", tone: "orange", target: "skills" },
  { label: "Certificates", icon: "award", tone: "orange", target: "certificates" },
  { label: "Streak", icon: "flame", tone: "orange", target: "streak" },
  { label: "Community", icon: "users", tone: "green", target: "community" },
  { label: "Games", icon: "gamepad", tone: "purple", href: "/#break" },
];

/** What the search box looks through. */
export const SEARCH: { label: string; kind: string; target: string }[] = [
  { label: CURRENT.course, kind: "Course", target: "continue" },
  ...RECOMMENDED.map((c) => ({ label: c.title.join(" "), kind: "Course", target: "courses" })),
  ...TASKS.map((t) => ({ label: t.title, kind: "Task", target: "tasks" })),
  { label: PROJECT.title, kind: "Project", target: "projects" },
  { label: PATH.name, kind: "Learning path", target: "path" },
  ...SKILLS.map((s) => ({ label: s.label, kind: "Skill", target: "skills" })),
  { label: LOBBY.name, kind: "Python game", target: "lobby" },
  { label: "My Certifications", kind: "Certificate", target: "certificates" },
  { label: "Community & Support", kind: "Community", target: "community" },
];
