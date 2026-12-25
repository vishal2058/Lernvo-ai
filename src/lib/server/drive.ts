// Photos live in the owner's Google Drive. A small Apps Script (google-drive/Code.gs) runs as the owner and
// is the only door to it: a Firebase service account cannot be used, because it has no Drive storage of its own.
const url = () => process.env.DRIVE_SCRIPT_URL?.trim() ?? "";
const key = () => process.env.DRIVE_SCRIPT_KEY?.trim() ?? "";
/** True as soon as one of the two is set, so a half-finished setup shows an error and does not quietly use GitHub. */
export const hasDrive = () => Boolean(url() || key());

export const TYPES = { webp: "image/webp", png: "image/png", jpg: "image/jpeg" } as const;
export type Kind = keyof typeof TYPES;

export class DriveError extends Error {}

async function ask<T>(body: Record<string, unknown>): Promise<T> {
  if (!key() || !/^https:\/\/script\.google\.com\/.+\/exec$/.test(url())) throw new DriveError("setup");
  let out: T & { error?: string };
  try {
    const res = await fetch(url(), { method: "POST", cache: "no-store", body: JSON.stringify({ ...body, key: key() }), signal: AbortSignal.timeout(25000) });
    // Google answers with a web page, not JSON, when the script is not deployed for "Anyone".
    out = await res.json();
  } catch (e) {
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
  const { type, data } = await ask<{ type: string; data: string }>({ action: "read", id });
  return { type, bytes: Buffer.from(data, "base64") };
}

/** What to tell the admin when Drive says no. */
export function explainDrive(e: unknown): string {
  const code = e instanceof DriveError ? e.message : "";
  if (code === "setup") return "Google Drive is only half connected. Check DRIVE_SCRIPT_URL and DRIVE_SCRIPT_KEY in Vercel.";
  if (code === "key") return "Google Drive did not accept the key. Copy it again and put it in Vercel as DRIVE_SCRIPT_KEY.";
  if (code === "access") return "Google Drive did not answer. In Apps Script, deploy the web app with access for “Anyone”.";
  if (code === "full") return "Google Drive could not keep this photo. Your storage may be full.";
  console.error("drive", e);
  return "Google Drive could not be reached. Try again in a minute.";
}
