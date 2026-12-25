import { headers } from "next/headers";

// Photos live in the owner's Google Drive, and private data too while no Firebase key is set. A small Apps Script (google-drive/Code.gs) runs as the owner and
// is the only door to it: a Firebase service account cannot be used, because it has no Drive storage of its own.
// The address is no secret: the script only answers this website, which it knows by the token Vercel signs for us.
const SCRIPT = "https://script.google.com/macros/s/AKfycbybfo2eGLbjFqxFFNChvgYi2luHMh532NJmQhre1NwgfkBK6LgPW6iqXpiNsTVHOJ6P/exec";

let last = "";
/** Vercel puts a short-lived token on every request to the server. After an answer is sent, the last one still works. */
async function vercelPass() {
  try {
    last = (await headers()).get("x-vercel-oidc-token") || last;
  } catch {}
  if (!last) throw new DriveError("local");
  return last;
}

export const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" } as const;
export type Kind = keyof typeof TYPES;

export class DriveError extends Error {}

async function ask<T>(body: Record<string, unknown>, pass: string, again = false): Promise<T> {
  let out: T & { error?: string };
  try {
    const res = await fetch(SCRIPT, { method: "POST", cache: "no-store", body: JSON.stringify({ ...body, pass }), signal: AbortSignal.timeout(25000) });
    // Google answers with a web page, not JSON, when the script is not deployed for "Anyone".
    out = await res.json();
  } catch (e) {
    // Google sometimes stumbles for a moment. Asking again is safe when nothing is written.
    if (again) return ask<T>(body, pass);
    throw new DriveError(e instanceof SyntaxError ? "access" : "offline");
  }
  if (out.error) throw new DriveError(out.error);
  return out;
}

export async function savePhoto(bytes: Buffer, name: string, kind: Kind) {
  const { id } = await ask<{ id: string }>({ action: "save", name: `${name}.${kind}`, type: TYPES[kind], data: bytes.toString("base64") }, await vercelPass());
  return `/media/${id}/${name}.${kind}`;
}

export async function readPhoto(id: string) {
  const { type, data } = await ask<{ type: string; data: string }>({ action: "read", id }, await vercelPass(), true);
  return { type, bytes: Buffer.from(data, "base64") };
}

/* ---- Private data ---- */
export type DriveOp = { op: "read"; path: string } | { op: "find"; from: string; where?: unknown[]; order?: string; limit: number } | { op: "save"; writes: unknown[] } | { op: "remove"; paths: string[] };
type Result = { error?: string; doc?: unknown; docs?: unknown[] };
type Waiting = { op: DriveOp; pass: string; done: (r: Result) => void; fail: (e: unknown) => void };
let waiting: Waiting[] = [];

/** Everything asked for at the same moment goes to Google in one request: each one takes a second or more. */
export const driveData = async (op: DriveOp): Promise<Result> => {
  const pass = await vercelPass();
  const r = await new Promise<Result>((done, fail) => {
    if (waiting.push({ op, pass, done, fail }) === 1) setTimeout(send);
  });
  if (r.error) throw new DriveError(r.error);
  return r;
};
async function send() {
  const now = waiting;
  waiting = [];
  try {
    const { results } = await ask<{ results: Result[] }>({ action: "data", ops: now.map((w) => w.op) }, now[now.length - 1].pass, now.every((w) => w.op.op === "read" || w.op.op === "find"));
    now.forEach((w, i) => w.done(results[i]));
  } catch (e) {
    now.forEach((w) => w.fail(e));
  }
}

/** The script is missing, closed to the website, or an older version. */
export const needsSetup = (e: unknown) => e instanceof DriveError && ["access", "action", "key", "pass", "setup-again"].includes(e.message);

/** What to tell the admin when Drive says no. */
export function explainDrive(e: unknown): string {
  const code = e instanceof DriveError ? e.message : "";
  if (code === "local") return "Google Drive works only on the live website.";
  if (code === "access") return "Google Drive did not answer. In Apps Script, deploy the web app with access for “Anyone”.";
  if (code === "full") return "Google Drive could not save this. Your storage may be full.";
  if (needsSetup(e)) return "The script in Google is an older version. Paste the new google-drive/Code.gs, run setup and deploy a new version.";
  if (code === "busy") return "Google Drive is busy. Try again in a few seconds.";
  console.error("drive", e);
  return "Google Drive could not be reached. Try again in a minute.";
}
