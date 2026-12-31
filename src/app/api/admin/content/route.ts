import { answer, notAdmin } from "@/lib/admin/auth";
import { fillIn } from "@/lib/content";
import { checkPart, PARTS } from "@/lib/content/schema";
import { isLocked, readParts } from "@/lib/server/content";

/** The newest content, straight from Firebase and not from the cache. `locked` is false while the database is open to everyone. */
export async function GET(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  try {
    const [locked, saved] = await Promise.all([isLocked(), readParts()]);
    const parts = locked ? saved : {};
    const all = fillIn(Object.fromEntries(Object.entries(parts).map(([id, p]) => [id, p.json])));
    return answer({
      locked,
      data: Object.fromEntries(PARTS.map((p) => [p.id, checkPart(p, all[p.id]).data])),
      base: Object.fromEntries(PARTS.map((p) => [p.id, parts[p.id]?.base ?? ""])),
    });
  } catch (e) {
    console.error("content", e instanceof Error ? e.message : e);
    return answer({ error: "server", text: "Firebase could not be reached. Try again in a minute." }, 502);
  }
}
