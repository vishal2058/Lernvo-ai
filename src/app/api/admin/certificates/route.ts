import { bad, bodyOf, forAdmin } from "@/lib/server/admin";
import { isNumber, newNumber, toCert } from "@/lib/server/certificates";
import { find, read, save, text } from "@/lib/server/firebase";

export const GET = forAdmin(async () => {
  const [list, active] = await Promise.all([find("certificates", { order: "-asked", limit: 1000 }), find("students", { limit: 1000 })]);
  const by = new Map(active.map((a) => [a.id, a]));
  // What is known about the student helps to decide.
  return { certificates: list.map(toCert).map((c) => ({ ...c, chapters: by.has(c.uid) ? Number(by.get(c.uid)!.chapters ?? 0) : null, seconds: by.has(c.uid) ? Number(by.get(c.uid)!.seconds ?? 0) : null })) };
});

export const POST = forAdmin(async (request) => {
  const b = await bodyOf(request);
  const now = Date.now();
  if (b.do === "decide") {
    const id = String(b.id ?? "");
    const status = String(b.status ?? "");
    if (!isNumber(id) || !["approved", "rejected", "cancelled", "waiting"].includes(status)) return bad("Unknown certificate.");
    const old = await read(`certificates/${id}`);
    if (!old) return bad("This certificate is not there any more.");
    const name = text(b.name, 60) || String(old.name);
    await save([{ path: `certificates/${id}`, set: { status, name, note: text(b.note, 300), decided: now }, onlyIf: "there" }]);
    return { certificate: toCert({ ...old, status, name, note: text(b.note, 300), decided: now }) };
  }
  if (b.do === "issue") {
    const names = [...new Set((Array.isArray(b.names) ? b.names : []).map((n) => text(n, 60)).filter((n) => n.length > 1))];
    const title = text(b.title, 80);
    const date = text(b.date, 10);
    if (!names.length || !title || !/^\d{4}-\d\d-\d\d$/.test(date)) return bad("Add the workshop, the date and at least one name.");
    if (names.length > 400) return bad("Make 400 or fewer at one time.");
    const made = names.map((name) => ({ id: newNumber("WS"), kind: "workshop", name, title, college: text(b.college, 120), date, score: 0, status: "approved", note: "", uid: "", email: "", asked: now, decided: now }));
    await save(made.map(({ id, ...set }) => ({ path: `certificates/${id}`, set, whole: true, onlyIf: "new" as const })));
    return { certificates: made.map((m) => toCert(m)) };
  }
  return bad("Unknown action.");
});
