// Fixed content of the student dashboard: menus, shortcuts and the roadmap.
// Course details are in src/lib/courses.ts and the learner's own numbers in src/lib/study.ts.
import type { IconName } from "./icons";

export type Tone = "blue" | "purple" | "green" | "orange" | "teal";
/** Things that open in a window instead of scrolling to a card. */
export type Tool = "practice" | "focus" | "notes" | "lobby";
export const TOOL_NAMES: Record<Tool, string> = {
  practice: "Python Practice",
  focus: "Focus Timer",
  notes: "Notes",
  lobby: "Hackers Lobby",
};

export const BRAND = { name: "Lernvo AI", tagline: "Learn • Build • Launch" };

type Place = { label: string; icon: IconName; target?: string; tool?: Tool; href?: string };
export type NavItem = Place & { children?: { label: string; href: string }[] };

export const NAV: NavItem[] = [
  { label: "Dashboard", icon: "home", target: "top" },
  { label: "All Courses", icon: "cap", target: "catalog" },
  { label: "Learning Path", icon: "path", target: "path" },
  { label: "Python Course", icon: "play", href: "/courses/python" },
  { label: "Python Practice", icon: "code", tool: "practice" },
  { label: "Hackers Lobby", icon: "terminal", tool: "lobby" },
  { label: "My Tasks", icon: "clipcheck", target: "tasks" },
  { label: "Focus Timer", icon: "clock", tool: "focus" },
  { label: "Notes", icon: "book", tool: "notes" },
  { label: "Certificates", icon: "shield", target: "certificates" },
  { label: "Community", icon: "users", target: "community" },
  {
    label: "More",
    icon: "grid",
    children: [
      { label: "Games", href: "/play" },
      { label: "AI Workshops", href: "/workshops" },
      { label: "For Companies", href: "/#companies" },
      { label: "FAQ", href: "/#questions" },
    ],
  },
];

/** Shortcuts on the phone home screen. */
export const TILES: (Place & { tone: Tone })[] = [
  { label: "Practice", icon: "code", tone: "blue", tool: "practice" },
  { label: "Focus", icon: "clock", tone: "teal", tool: "focus" },
  { label: "Notes", icon: "book", tone: "orange", tool: "notes" },
  { label: "My Path", icon: "pin", tone: "purple", target: "path" },
  { label: "Progress", icon: "target", tone: "green", target: "progress" },
  { label: "Certificates", icon: "award", tone: "orange", target: "certificates" },
  { label: "Community", icon: "users", tone: "blue", target: "community" },
  { label: "Games", icon: "gamepad", tone: "purple", href: "/play" },
];

export const TOOLS: (Place & { tone: Tone })[] = [
  { label: "Practice", icon: "code", tone: "blue", tool: "practice" },
  { label: "Focus Timer", icon: "clock", tone: "green", tool: "focus" },
  { label: "Notes", icon: "book", tone: "purple", tool: "notes" },
  { label: "Play a Game", icon: "gamepad", tone: "orange", href: "/play" },
];

/** Course ids shown in the "Start with a language" card. */
export const FIRST_COURSES: { id: string; tone: Tone }[] = [
  { id: "python", tone: "blue" },
  { id: "javascript", tone: "orange" },
  { id: "java", tone: "purple" },
  { id: "cpp", tone: "green" },
];

export const PATH = {
  name: "AI/ML Engineer Path",
  steps: ["Python", "Machine Learning", "Deep Learning", "Generative AI", "Deployment"],
};

export const PROJECT = { title: "AI Study Assistant", stack: "(Using LLM + FastAPI)" };

/**
 * The coding game at /play/hackers.
 */
export const LOBBY = {
  name: "Hackers Lobby",
  line: "Escape 100 cells with Python",
  steps: [
    ["Write real Python", "100 levels, from print() to algorithms."],
    ["Beat the zombies", "Open 4 locks before they reach you."],
    ["Escape the prison", "Clear all 100 cells to finish the game."],
  ] as [string, string][],
};
