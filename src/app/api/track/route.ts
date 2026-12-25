import sitemap from "@/app/sitemap";
import { answer, fromElsewhere, isAdminEmail, whoIs } from "@/lib/admin/auth";
import { COURSE_IDS } from "@/lib/lesson-courses";
import { hasStorage, indiaDay, save, StorageError, text, type Write } from "@/lib/server/firebase";

// Only real pages and well-known places are counted by name, so nobody can fill the counters with nonsense.
const pages = async () => new Set(["/", "/login", "/dashboard", "/privacy", "/verify", "/blog", "/colleges", ...COURSE_IDS.flatMap((c) => [`/courses/${c}/certificate`, `/hi/courses/${c}/certificate`]), ...(await sitemap()).map((p) => new URL(p.url).pathname)]);
const PLACES: [RegExp, string][] = [[/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/(^|\.)(facebook|fb)\.com$/, "Facebook"], [/(^|\.)instagram\.com$/, "Instagram"], [/(^|\.)(linkedin\.com|lnkd\.in)$/, "LinkedIn"], [/whatsapp|(^|\.)wa\.me$/, "WhatsApp"], [/youtu/, "YouTube"], [/(^|\.)(t\.co|x\.com|twitter\.com)$/, "X"], [/chatgpt|openai|claude|perplexity|gemini/, "AI assistant"]];

const whole = (v: unknown, max: number) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(0, Math.round(v))) : 0);

/**
 * Counts visits. Without a login token the visit has no name: only pages, time, phone or computer, and the site it came from.
 * A token is sent only by students who said yes, and their record exists only then. No IP address is saved.
 */
export async function POST(request: Request) {
  if (!hasStorage()) return answer({ off: true });
  if (fromElsewhere(request) || /bot|crawl|spider|preview|headless/i.test(request.headers.get("user-agent") ?? "")) return answer({ ok: false });
  const b = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const visit = text(b?.visit, 40);
  const asked = text(b?.path, 120).replace(/(.)\/$/, "$1");
  if (!b || !/^[a-z0-9]{12,40}$/.test(visit) || !asked.startsWith("/") || asked.startsWith("/admin")) return answer({ ok: false }, 400);
  const path = (await pages().catch(() => new Set<string>())).has(asked) ? asked : "/other";
  const who = await whoIs(request);
  if (who && isAdminEmail(who.email)) return answer({ ok: true });

  const now = Date.now();
  const seconds = whole(b.seconds, 180);
  const opened = b.opened === true;
  const begin = b.begin === true;
  const phone = b.phone === true;
  const site = text(b.from, 80).toLowerCase();
  const from = !site ? "Direct" : (PLACES.find(([r]) => r.test(site))?.[1] ?? "Other website");
  const day: Write = {
    path: `days/${indiaDay(now)}`,
    set: { at: now },
    add: [
      ["seconds", seconds],
      ...(opened ? ([[["pages", path], 1]] as [string[], number][]) : []),
      ...(begin ? ([["visits", 1], [phone ? "phone" : "computer", 1], [["from", from], 1], ...(b.first === true ? [["newPeople", 1]] : [])] as [string | string[], number][]) : []),
    ],
  };
  const one: Write = {
    path: `visits/${visit}`,
    set: { last: now, page: path, ...(begin ? { start: now, phone, from, first: b.first === true } : {}) },
    add: [["seconds", seconds]],
    join: [["trail", [path]]],
  };
  const s = (b.study ?? {}) as Record<string, unknown>;
  const student: Write | null = who && {
    path: `students/${who.sub}`,
    set: { last: now, page: path, chapters: whole(s.chapters, 200), exam: whole(s.exam, 100), xp: whole(s.xp, 1e6), games: whole(s.games, 100) },
    add: [["seconds", seconds], ...(b.named === true ? ([["visits", 1]] as [string, number][]) : []), ...(seconds ? ([[["pages", path], seconds]] as [string[], number][]) : [])],
    onlyIf: "there",
  };
  try {
    try {
      await save(student ? [day, { ...one, set: { ...one.set, uid: who!.sub } }, student] : [day, one]);
    } catch (e) {
      // The student has not agreed, or took it back: count the visit without a name.
      if (!student || !(e instanceof StorageError) || (e.status !== 404 && e.status !== 400 && e.status !== 409)) throw e;
      await save([day, one]);
    }
    return answer({ ok: true });
  } catch (e) {
    console.error("track", e instanceof Error ? e.message : e);
    return answer({ off: true });
  }
}
