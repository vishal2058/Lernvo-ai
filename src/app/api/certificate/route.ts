import { answer, whoIs } from "@/lib/admin/auth";
import { getContent } from "@/lib/content";
import { newNumber, toCert } from "@/lib/server/certificates";
import { find, hasStorage, indiaDay, save, text } from "@/lib/server/firebase";

const NEED = 16;
const mine = async (uid: string) => (await find("certificates", { where: ["uid", "EQUAL", uid], limit: 20 })).map(toCert).find((c) => c.kind === "python");
const forStudent = (c: NonNullable<Awaited<ReturnType<typeof mine>>>) => ({ id: c.id, name: c.name, score: c.score, date: c.date, status: c.status, note: c.note });

/** The Python certificate of the logged-in student. */
export async function GET(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  try {
    const c = await mine(who.sub);
    return answer({ certificate: c ? forStudent(c) : null });
  } catch {
    return answer({ off: true });
  }
}

export async function POST(request: Request) {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login" }, 401);
  if (!hasStorage()) return answer({ off: true });
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const name = text(b.name, 60);
  const score = Number(b.score);
  if (name.length < 2 || !Number.isInteger(score) || score < NEED || score > 21) return answer({ error: "bad" }, 400);
  try {
    const old = await mine(who.sub);
    const now = Date.now();
    // An approved certificate cannot be renamed by the student. A refused one can be asked for again.
    if (old && (old.status === "approved" || old.status === "cancelled")) return answer({ certificate: forStudent(old) });
    const status = (await getContent()).CONTROL.certificates.approval ? "waiting" : "approved";
    const id = old?.id ?? newNumber("PY");
    const cert = { kind: "python", title: "Python Programming Course", college: "", name, score: Math.max(score, old?.score ?? 0), date: indiaDay(now), status, note: "", uid: who.sub, email: text(who.email, 120), asked: now, decided: status === "approved" ? now : 0 };
    await save([{ path: `certificates/${id}`, set: cert, whole: true }]);
    return answer({ certificate: forStudent({ ...toCert({ ...cert, id }) }) });
  } catch (e) {
    console.error("certificate", e instanceof Error ? e.message : e);
    return answer({ error: "server" }, 502);
  }
}
