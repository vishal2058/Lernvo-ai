// The private storage, used from the server only. With FIREBASE_SERVICE_ACCOUNT it is Firestore and the login list
// of the Firebase project. Without it, the same data is kept in a Google Sheet in the owner's Drive.
// Students, visits, certificates and requests live here and never in GitHub, because that project is public.
// The browser cannot read any of it: the database rules can stay fully closed.
import { createSign } from "node:crypto";
import { DriveError, driveData, explainDrive, needsSetup, type DriveOp } from "./drive";

type Key = { project_id: string; client_email: string; private_key: string };
let key: Key | null | undefined;

function serviceKey(): Key | null {
  if (key !== undefined) return key;
  try {
    const k = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT ?? "") as Key;
    key = k.project_id && k.client_email && k.private_key ? { ...k, private_key: k.private_key.replace(/\\n/g, "\n") } : null;
  } catch {
    key = null;
  }
  return key;
}
/** Only the Firebase key can list, block and delete logins. */
export const hasLogins = () => Boolean(serviceKey());
/** Always true now: Google Drive needs no settings here. A problem with it shows up when it is used. */
export const hasStorage = () => true;

async function drive(op: DriveOp) {
  try {
    return await driveData(op);
  } catch (e) {
    if (e instanceof DriveError && e.message === "missing") throw new StorageError(404, "Not there");
    if (e instanceof DriveError && e.message === "exists") throw new StorageError(409, "Already there");
    throw e;
  }
}

export class StorageError extends Error {
  constructor(public status: number, text: string) {
    super(text);
  }
}

let pass: { token: string; until: number } | undefined;
async function accessToken() {
  if (pass && pass.until > Date.now()) return pass.token;
  const k = serviceKey()!;
  const now = Math.floor(Date.now() / 1000);
  const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const body = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({ iss: k.client_email, scope: "https://www.googleapis.com/auth/cloud-platform", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })}`;
  const sign = createSign("RSA-SHA256").update(body).sign(k.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${body}.${sign}` }),
  });
  if (!res.ok) throw new StorageError(401, "The Firebase key was not accepted");
  const t = (await res.json()) as { access_token: string; expires_in: number };
  pass = { token: t.access_token, until: Date.now() + (t.expires_in - 120) * 1000 };
  return pass.token;
}

async function google<T>(url: string, body?: unknown, method = body ? "POST" : "GET"): Promise<T> {
  const res = await fetch(url, { method, cache: "no-store", headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  if (!res.ok) {
    type Bad = { error?: { message?: string } };
    const e = (await res.json().catch(() => ({}))) as Bad | Bad[];
    throw new StorageError(res.status, (Array.isArray(e) ? e[0] : e)?.error?.message ?? "Firebase error");
  }
  return res.json() as Promise<T>;
}

/* ---- Firestore ---- */
type Value = { stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null; mapValue?: { fields?: Record<string, Value> }; arrayValue?: { values?: Value[] } };
export type Doc = Record<string, unknown> & { id: string };

const enc = (v: unknown): Value => {
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (v && typeof v === "object") return { mapValue: { fields: encAll(v as Record<string, unknown>) } };
  return { nullValue: null };
};
const encAll = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const dec = (v: Value): unknown =>
  v.stringValue ?? v.booleanValue ?? v.doubleValue ?? (v.integerValue !== undefined ? Number(v.integerValue) : v.mapValue ? decAll(v.mapValue.fields) : v.arrayValue ? (v.arrayValue.values ?? []).map(dec) : null);
const decAll = (f: Record<string, Value> = {}) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, dec(v)]));

const root = () => `projects/${serviceKey()!.project_id}/databases/(default)/documents`;
const API = "https://firestore.googleapis.com/v1/";
type Raw = { name: string; fields?: Record<string, Value> };
const toDoc = (r: Raw): Doc => ({ ...decAll(r.fields), id: r.name.split("/").pop()! });

export async function read(path: string): Promise<Doc | null> {
  if (!hasLogins()) return (await drive({ op: "read", path })).doc as Doc | null;
  try {
    return toDoc(await google<Raw>(`${API}${root()}/${path}`));
  } catch (e) {
    // A missing document and a missing database are both 404. Only the first one is normal.
    if (e instanceof StorageError && e.status === 404 && !/database.*does not exist/i.test(e.message)) return null;
    throw e;
  }
}

type Test = [field: string, op: "EQUAL" | "LESS_THAN" | "GREATER_THAN_OR_EQUAL", value: string | number | boolean];
export async function find(from: string, { where, order, limit = 100 }: { where?: Test; order?: string; limit?: number } = {}): Promise<Doc[]> {
  if (!hasLogins()) return (await drive({ op: "find", from, where, order, limit })).docs as Doc[];
  const rows = await google<{ document?: Raw }[]>(`${API}${root()}:runQuery`, {
    structuredQuery: {
      from: [{ collectionId: from }],
      ...(where ? { where: { fieldFilter: { field: { fieldPath: where[0] }, op: where[1], value: enc(where[2]) } } } : {}),
      ...(order ? { orderBy: [{ field: { fieldPath: order.replace("-", "") }, direction: order.startsWith("-") ? "DESCENDING" : "ASCENDING" }] } : {}),
      limit,
    },
  });
  return rows.flatMap((r) => (r.document ? [toDoc(r.document)] : []));
}

/** One change to one document. `add` counts up, `join` adds to a list once. Field names may be paths such as ["pages", "/courses"]. */
export type Write = { path: string; set?: Record<string, unknown>; add?: [string | string[], number][]; join?: [string, string[]][]; onlyIf?: "there" | "new"; whole?: boolean };
const field = (f: string | string[]) => (Array.isArray(f) ? f : [f]).map((x) => (/^[A-Za-z_]\w*$/.test(x) ? x : `\`${x.replace(/[\\`]/g, "\\$&")}\``)).join(".");

export const save = (writes: Write[]): Promise<unknown> =>
  !hasLogins() ? drive({ op: "save", writes }) : google(`${API}${root()}:commit`, {
    writes: writes.map((w) => ({
      update: { name: `${root()}/${w.path}`, fields: encAll(w.set ?? {}) },
      ...(w.whole ? {} : { updateMask: { fieldPaths: Object.keys(w.set ?? {}).map(field) } }),
      ...(w.add || w.join
        ? {
            updateTransforms: [
              ...(w.add ?? []).map(([f, n]) => ({ fieldPath: field(f), increment: { integerValue: String(Math.round(n)) } })),
              ...(w.join ?? []).map(([f, v]) => ({ fieldPath: field(f), appendMissingElements: { values: v.map(enc) } })),
            ],
          }
        : {}),
      ...(w.onlyIf ? { currentDocument: { exists: w.onlyIf === "there" } } : {}),
    })),
  });

export const remove = async (paths: string[]) => {
  if (!hasLogins()) return void (await drive({ op: "remove", paths }));
  for (let i = 0; i < paths.length; i += 400) await google(`${API}${root()}:commit`, { writes: paths.slice(i, i + 400).map((p) => ({ delete: `${root()}/${p}` })) });
};

/* ---- Logins ---- */
export type Account = { id: string; name: string; email: string; photo: string; created: number; last: number; blocked: boolean; google: boolean };
type RawUser = { localId: string; displayName?: string; email?: string; photoUrl?: string; createdAt?: string; lastLoginAt?: string; disabled?: boolean; providerUserInfo?: { providerId: string }[] };
const toAccount = (u: RawUser): Account => ({ id: u.localId, name: u.displayName ?? "", email: u.email ?? "", photo: u.photoUrl ?? "", created: Number(u.createdAt ?? 0), last: Number(u.lastLoginAt ?? 0), blocked: u.disabled === true, google: Boolean(u.providerUserInfo?.some((p) => p.providerId === "google.com")) });
const ids = () => `https://identitytoolkit.googleapis.com/v1/projects/${serviceKey()!.project_id}/accounts`;

// Without the Firebase key the login list cannot be read, so each student is written down when they use the website.
const toPerson = (d: Doc): Account => ({ id: d.id, name: String(d.name ?? ""), email: String(d.email ?? ""), photo: String(d.photo ?? ""), created: Number(d.created ?? 0), last: Number(d.last ?? 0), blocked: false, google: d.google === true });
export async function rememberPerson(who: { sub: string; name?: string; email?: string; picture?: string; firebase?: { sign_in_provider?: string } }) {
  if (hasLogins()) return;
  const now = Date.now();
  const old = await read(`people/${who.sub}`);
  if (old && now - Number(old.last ?? 0) < 3600000) return;
  await save([{ path: `people/${who.sub}`, set: { name: text(who.name, 80), email: text(who.email, 120), photo: text(who.picture, 500), google: who.firebase?.sign_in_provider === "google.com", last: now, ...(old ? {} : { created: now }) } }]);
}

export async function accounts(): Promise<Account[]> {
  if (!hasLogins()) return (await find("people", { limit: 10000 })).map(toPerson);
  const out: Account[] = [];
  let next = "";
  // Up to 10,000 students.
  for (let i = 0; i < 10; i++) {
    const page = await google<{ users?: RawUser[]; nextPageToken?: string }>(`${ids()}:batchGet?maxResults=1000${next && `&nextPageToken=${encodeURIComponent(next)}`}`);
    out.push(...(page.users ?? []).map(toAccount));
    if (!page.nextPageToken || !page.users?.length) break;
    next = page.nextPageToken;
  }
  return out;
}
export async function account(id: string) {
  if (!hasLogins()) {
    const d = await read(`people/${id}`);
    return d ? toPerson(d) : null;
  }
  const r = await google<{ users?: RawUser[] }>(`${ids()}:lookup`, { localId: [id] });
  return r.users?.[0] ? toAccount(r.users[0]) : null;
}
export const setBlocked = (id: string, on: boolean) => google(`${ids()}:update`, { localId: id, disableUser: on });
export const deleteAccount = (id: string) => google(`${ids()}:delete`, { localId: id });

/** What to tell the admin when Firebase says no. */
export function explainStorage(e: unknown): { text: string; code: string } {
  if (e instanceof DriveError) return { code: needsSetup(e) ? "storage" : "drive", text: explainDrive(e) };
  if (e instanceof StorageError) {
    if (/database.*does not exist|has not been used|is disabled/i.test(e.message)) return { code: "database", text: "The Firebase database is not created yet." };
    if (e.status === 401) return { code: "key", text: "Firebase did not accept the key. Make a new one and put it in Vercel as FIREBASE_SERVICE_ACCOUNT." };
    if (e.status === 403) return { code: "key", text: "The Firebase key has no permission. Make a new one from Project settings, Service accounts." };
    if (e.status === 404) return { code: "gone", text: "This is not there any more. Reload the page." };
    if (e.status === 429) return { code: "limit", text: "Today’s free Firebase limit is used up. It starts again tomorrow." };
  }
  console.error("storage", e);
  return { code: "server", text: "The information could not be loaded. Try again in a minute." };
}

/** Today in India, as YYYY-MM-DD. */
export const indiaDay = (t = Date.now()) => new Date(t + 5.5 * 3600000).toISOString().slice(0, 10);
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");
/** How long the list of single visits is kept. */
export const KEEP_DAYS = 90;
export async function forgetOldVisits() {
  const old = await find("visits", { where: ["last", "LESS_THAN", Date.now() - KEEP_DAYS * 86400000], limit: 300 });
  if (old.length) await remove(old.map((v) => `visits/${v.id}`));
}
