// Photos live in the owner's Google Drive, and private data too while no Firebase key is set. A small Apps Script (google-drive/Code.gs) runs as the owner and
// is the only door to it: a Firebase service account cannot be used, because it has no Drive storage of its own.
const url = () => process.env.DRIVE_SCRIPT_URL?.trim() ?? "";
const key = () => process.env.DRIVE_SCRIPT_KEY?.trim() ?? "";
/** True as soon as one of the two is set, so a half-finished setup shows an error and does not quietly use GitHub. */
export const hasDrive = () => Boolean(url() || key());

/** Both settings are there, so private data can be kept in Drive. */
export const driveReady = () => Boolean(url() && key());

export const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" } as const;
export type Kind = keyof typeof TYPES;

export class DriveError extends Error {}

async function ask<T>(body: Record<string, unknown>, again = false): Promise<T> {
  if (!key() || !/^https:\/\/script\.google\.com\/.+\/exec$/.test(url())) throw new DriveError("setup");
  let out: T & { error?: string };
  try {
    const res = await fetch(url(), { method: "POST", cache: "no-store", body: JSON.stringify({ ...body, key: key() }), signal: AbortSignal.timeout(25000) });
    // Google answers with a web page, not JSON, when the script is not deployed for "Anyone".
    out = await res.json();
  } catch (e) {
    // Google sometimes stumbles for a moment. Asking again is safe when nothing is written.
    if (again) return ask<T>(body);
    throw new DriveError(e instanceof SyntaxError ? "access" : "offline");
  }
  if (out.error) throw new DriveError(out.error);
  return out;
}

export async function savePhoto(bytes: Buffer, name: string, kind: Kind) {
  const { id } = await ask<{ id: string }>({ action: "save", name: `${name}.${kind}`, type: TYPES[kind], data: bytes.toString("base64") });
  return `/media/${id}/${name}.${kind}`;
}

export async function readPhoto(id: string) {
  const { type, data } = await ask<{ type: string; data: string }>({ action: "read", id }, true);
  return { type, bytes: Buffer.from(data, "base64") };
}

/* ---- Private data ---- */
export type DriveOp = { op: "read"; path: string } | { op: "find"; from: string; where?: unknown[]; order?: string; limit: number } | { op: "save"; writes: unknown[] } | { op: "remove"; paths: string[] };
type Result = { error?: string; doc?: unknown; docs?: unknown[] };
type Waiting = { op: DriveOp; done: (r: Result) => void; fail: (e: unknown) => void };
let waiting: Waiting[] = [];

/** Everything asked for at the same moment goes to Google in one request: each one takes a second or more. */
export const driveData = async (op: DriveOp): Promise<Result> => {
  const r = await new Promise<Result>((done, fail) => {
    if (waiting.push({ op, done, fail }) === 1) setTimeout(send);
  });
  if (r.error) throw new DriveError(r.error);
  return r;
};
async function send() {
  const now = waiting;
  waiting = [];
  try {
    const { results } = await ask<{ results: Result[] }>({ action: "data", ops: now.map((w) => w.op) }, now.every((w) => w.op.op === "read" || w.op.op === "find"));
    now.forEach((w, i) => w.done(results[i]));
  } catch (e) {
    now.forEach((w) => w.fail(e));
  }
}

/** What to tell the admin when Drive says no. */
export function explainDrive(e: unknown): string {
  const code = e instanceof DriveError ? e.message : "";
  if (code === "setup") return "Google Drive is only half connected. Check DRIVE_SCRIPT_URL and DRIVE_SCRIPT_KEY in Vercel.";
  if (code === "key") return "Google Drive did not accept the key. Copy it again and put it in Vercel as DRIVE_SCRIPT_KEY.";
  if (code === "access") return "Google Drive did not answer. In Apps Script, deploy the web app with access for “Anyone”.";
  if (code === "full") return "Google Drive could not save this. Your storage may be full.";
  if (code === "action" || code === "setup-again") return "The script in Google is an older version. Paste the new google-drive/Code.gs, run setup and deploy a new version.";
  if (code === "busy") return "Google Drive is busy. Try again in a few seconds.";
  console.error("drive", e);
  return "Google Drive could not be reached. Try again in a minute.";
}
