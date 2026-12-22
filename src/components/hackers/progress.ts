export type Progress = { open: number; stars: Record<number, number>; mute: boolean; practice: boolean };
const EMPTY: Progress = { open: 1, stars: {}, mute: false, practice: false };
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
  return { ...mine, open: Math.max(mine.open, guest.open), stars };
}

export function saveProgress(p: Progress, uid?: string) {
  try {
    localStorage.setItem(key(uid), JSON.stringify(p));
  } catch {
    /* storage blocked: progress lasts for this visit */
  }
}
