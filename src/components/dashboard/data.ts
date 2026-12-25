// Fixed content of the student dashboard: its four screens, the tools and the roadmap.
// The course list comes from the admin panel and the learner's own numbers from src/lib/study.ts.
import type { IconName } from "./icons";

/** Things that open in a window. */
export type Tool = "focus" | "notes" | "lobby";
export const TOOL_NAMES: Record<Tool, string> = { focus: "Focus Timer", notes: "Notes", lobby: "Hackers Lobby" };

/** The four screens. The open one is kept in the address (#view-courses), so the Back button works. */
export const VIEWS = [
  { id: "home", label: "Dashboard", icon: "grid" },
  { id: "catalog", label: "Courses", icon: "cap" },
  { id: "practice", label: "Practice", icon: "code" },
  { id: "progress", label: "Progress", icon: "bars" },
] as const satisfies { id: string; label: string; icon: IconName }[];
export type View = (typeof VIEWS)[number]["id"];

/** Addresses from the older dashboard still open the right screen. */
export const OLD_VIEWS: Record<string, View> = { tasks: "progress", certificates: "progress", path: "catalog", community: "home" };

/** The order we recommend, by course id. A course that is not in the list any more is left out. */
export const PATH = ["python", "ai-fundamentals", "data-science", "machine-learning", "generative-ai", "ai-agents", "quantum-ai"];

/** Shown under "Your courses" until the learner has saved some. */
export const TRENDING = ["ai-agents", "machine-learning", "power-bi", "quantum-ai"];

/** The coding game at /play/hackers. */
export const LOBBY = {
  name: "Hackers Lobby",
  line: "Escape 100 cells with Python",
  steps: [
    ["Write real Python", "100 levels, from print() to algorithms."],
    ["Beat the zombies", "Open 4 locks before they reach you."],
    ["Escape the prison", "Clear all 100 cells to finish the game."],
  ] as [string, string][],
};
