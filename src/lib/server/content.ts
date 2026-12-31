// The words and pictures of the website live in Firestore, in the collection "website": one document for each part.
// Everyone may read them. Only the admin may write: the login of the admin is sent along, and the database rules
// (firestore.rules) check it. The files in /content are only the starting text, used until a part is saved once.
import { checkPart, PARTS, partById, type Problem } from "@/lib/content/schema";

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "lernvo-ai-9c429";
const ROOT = `projects/${PROJECT}/databases/(default)/documents`;
const API = `https://firestore.googleapis.com/v1/${ROOT}`;

export type Saved = Record<string, { json: string; base: string }>;

/** True when strangers are kept out. An open database would let anyone rewrite the website, so then it is not used. */
export async function isLocked() {
  const res = await fetch(`${API}/locked/check`, { cache: "no-store", signal: AbortSignal.timeout(10000) });
  if (res.status === 403) return true;
  if (res.status === 404 || res.ok) return false;
  throw new Error(`Firestore answered ${res.status}`);
}

/** Before each publish. The answer is remembered for ten minutes, because asking takes longer than saving. */
let lockedUntil = 0;
async function stillLocked() {
  if (lockedUntil > Date.now()) return true;
  const ok = await isLocked();
  if (ok) lockedUntil = Date.now() + 600000;
  return ok;
}

export async function readParts(): Promise<Saved> {
  const res = await fetch(`${API}:batchGet`, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documents: PARTS.map((p) => `${ROOT}/website/${p.id}`) }),
  });
  if (!res.ok) throw new Error(`Firestore answered ${res.status}`);
  const rows = (await res.json()) as { found?: { name: string; updateTime: string; fields?: { json?: { stringValue?: string } } } }[];
  return Object.fromEntries(rows.flatMap(({ found: d }) => (d?.fields?.json?.stringValue ? [[d.name.split("/").pop()!, { json: d.fields.json.stringValue, base: d.updateTime }]] : [])));
}

export type Result = { ok: true; base: Record<string, string>; data: Record<string, unknown> } | { ok: false; status: number; code?: string; text: string; bad?: Problem[] };
const no = (status: number, text: string, code?: string): Result => ({ ok: false, status, text, code });

/** Saves all changed parts together, or none of them. */
export async function publish(changes: Record<string, unknown>, base: Record<string, unknown>, token: string): Promise<Result> {
  const data: Record<string, unknown> = {};
  const bad: Problem[] = [];
  for (const [id, value] of Object.entries(changes)) {
    const p = partById(id);
    if (!p) return no(400, "Unknown part.");
    const done = checkPart(p, value);
    bad.push(...done.bad.map((b) => ({ at: `${p.label} › ${b.at}`, text: b.text })));
    data[id] = done.data;
  }
  const ids = Object.keys(data);
  if (bad.length) return { ok: false, status: 422, text: "Please fix these first.", bad };
  if (!ids.length) return no(400, "There is nothing to publish.");
  // One document in Firestore holds about one million letters.
  const big = ids.find((id) => Buffer.byteLength(JSON.stringify(data[id])) > 950000);
  if (big) return no(413, `“${partById(big)!.label}” is too long to save. Delete some old entries.`);
  if (!(await stillLocked())) return no(409, "Your Firebase database is open to everyone. Add the rules first.", "rules");

  const res = await fetch(`${API}:commit`, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      writes: ids.map((id) => ({
        update: { name: `${ROOT}/website/${id}`, fields: { json: { stringValue: JSON.stringify(data[id]) }, at: { integerValue: String(Date.now()) } } },
        currentDocument: base[id] ? { updateTime: base[id] } : { exists: false },
      })),
    }),
  });
  const out = (await res.json().catch(() => ({}))) as { commitTime?: string; writeResults?: { updateTime?: string }[]; error?: { status?: string; message?: string } };
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) return no(403, "Firebase did not let the admin save. Put the rules in again.", "rules");
    if (["FAILED_PRECONDITION", "ALREADY_EXISTS", "ABORTED", "NOT_FOUND"].includes(out.error?.status ?? "")) return no(409, "This was changed somewhere else, maybe on another phone or computer. Copy your new text, reload this page and add it again.");
    if (res.status === 429) return no(429, "Today’s free Firebase limit is used up. It starts again tomorrow.");
    throw new Error(out.error?.message ?? `Firestore answered ${res.status}`);
  }
  return { ok: true, data, base: Object.fromEntries(ids.map((id, i) => [id, out.writeResults?.[i]?.updateTime ?? out.commitTime ?? ""])) };
}
