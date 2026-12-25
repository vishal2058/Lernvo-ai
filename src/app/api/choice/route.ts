import { after } from "next/server";
import { answer, isAdminEmail, whoIs } from "@/lib/admin/auth";
import { find, hasStorage, read, rememberPerson, remove, save, text } from "@/lib/server/firebase";

// A student's own choice about saving their learning activity.
export async function GET(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  // The admin is not counted as a visitor and is not asked. The login is sent so the counter can leave it out.
  if (isAdminEmail(who.email)) return answer({ agreed: true, asked: true });
  after(() => rememberPerson(who).catch((e) => console.error("person", e instanceof Error ? e.message : e)));
  try {
    const [agreed, asked] = await Promise.all([read(`students/${who.sub}`), read(`choices/${who.sub}`)]);
    return answer({ agreed: Boolean(agreed), asked: Boolean(asked) });
  } catch {
    return answer({ off: true });
  }
}

export async function POST(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  const b = (await request.json().catch(() => ({}))) as { agree?: unknown };
  const agree = b.agree === true;
  const now = Date.now();
  try {
    if (agree) {
      if (!(await read(`students/${who.sub}`))) await save([{ path: `students/${who.sub}`, set: { name: text(who.name, 80), first: now, last: now, seconds: 0, visits: 0 }, whole: true }]);
    } else {
      // Saying no also removes everything saved so far.
      const visits = await find("visits", { where: ["uid", "EQUAL", who.sub], limit: 1000 });
      await remove([`students/${who.sub}`, ...visits.map((v) => `visits/${v.id}`)]);
    }
    await save([{ path: `choices/${who.sub}`, set: { agree, at: now }, whole: true }]);
    return answer({ agreed: agree, asked: true });
  } catch (e) {
    console.error("choice", e instanceof Error ? e.message : e);
    return answer({ error: "server" }, 502);
  }
}
