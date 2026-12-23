export type Progress = { open: number; stars: Record<number, number>; mute: boolean; practice: boolean; coins: number };
const EMPTY: Progress = { open: 1, stars: {}, mute: false, practice: false, coins: 100 };
const key = (uid?: string) => `lernvo-hackers-${uid ?? "guest"}`;

function read(k: string): Progress {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(k) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

/** Progress for this account. What was played before logging in is added to it. */
export function loadProgress(uid?: string): Progress {
  const mine = read(key(uid));
  if (!uid) return mine;
  const guest = read(key());
  const stars = { ...mine.stars };
  for (const [l, s] of Object.entries(guest.stars)) stars[+l] = Math.max(stars[+l] ?? 0, s);
  return { ...mine, open: Math.max(mine.open, guest.open), stars, coins: Math.max(mine.coins, guest.coins) };
}

export function saveProgress(p: Progress, uid?: string) {
  try {
    localStorage.setItem(key(uid), JSON.stringify(p));
  } catch {
    /* storage blocked: progress lasts for this visit */
  }
}

export const XP_EACH = 25;
/** Level and XP shown in the game: every cleared mission is worth the same 25 XP as on the dashboard. */
export function rank(p: Progress) {
  const xp = Object.keys(p.stars).length * XP_EACH;
  return { lv: Math.floor(xp / 100) + 1, xp, into: xp % 100 };
}
export const BADGES: { name: string; how: string; done: (p: Progress) => boolean }[] = [
  { name: "First escape", how: "Clear level 1", done: (p) => !!p.stars[1] },
  { name: "Snake charmer", how: "Escape the anaconda in level 2", done: (p) => !!p.stars[2] },
  { name: "Train jumper", how: "Jump from the night train in level 4", done: (p) => !!p.stars[4] },
  { name: "King slayer", how: "Beat the Zombie King in level 10", done: (p) => !!p.stars[10] },
  { name: "Clean code", how: "Get 3 stars on 5 levels", done: (p) => Object.values(p.stars).filter((s) => s === 3).length >= 5 },
  { name: "Perfectionist", how: "Get 3 stars on 25 levels", done: (p) => Object.values(p.stars).filter((s) => s === 3).length >= 25 },
  { name: "Rich hacker", how: "Save up 500 coins", done: (p) => p.coins >= 500 },
  { name: "Halfway out", how: "Clear 50 levels", done: (p) => Object.keys(p.stars).length >= 50 },
  { name: "Legend", how: "Clear all 100 levels", done: (p) => Object.keys(p.stars).length >= 100 },
];
