// Who may use the admin panel. The browser sends the Firebase login token with every request, and the token is
// checked here, on the server, against Google's public keys. Nothing in the browser decides who is the admin.
import { createHash, X509Certificate, verify } from "node:crypto";

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "lernvo-ai-9c429";
const KEYS = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
// The one admin's email, as a SHA-256 fingerprint: this project is public, so the address itself is not written here.
const ADMIN = "301fc5315a7f3e61490655bb57ad60280a0108b38c3aaa2e79f94652ace66780";

let keys: { list: Record<string, string>; until: number } | undefined;
async function googleKeys() {
  if (keys && keys.until > Date.now()) return keys.list;
  const res = await fetch(KEYS, { cache: "no-store" });
  if (!res.ok) throw new Error("Google keys are not available");
  const age = Number(/max-age=(\d+)/.exec(res.headers.get("cache-control") ?? "")?.[1] ?? 600);
  keys = { list: await res.json(), until: Date.now() + age * 1000 };
  return keys.list;
}

const part = (s: string) => JSON.parse(Buffer.from(s, "base64url").toString("utf8"));

export type Who = { sub: string; name?: string; email?: string; email_verified?: boolean; picture?: string; firebase?: { sign_in_provider?: string } };

async function readToken(token: string): Promise<Who | null> {
  const bits = token.split(".");
  if (bits.length !== 3) return null;
  try {
    const head = part(bits[0]);
    const body = part(bits[1]);
    const now = Date.now() / 1000;
    if (head.alg !== "RS256" || typeof head.kid !== "string") return null;
    if (body.aud !== PROJECT || body.iss !== `https://securetoken.google.com/${PROJECT}` || !body.sub) return null;
    if (!(body.exp > now) || !(body.iat <= now + 60)) return null;
    const list = await googleKeys();
    if (!Object.hasOwn(list, head.kid)) return null;
    const key = new X509Certificate(list[head.kid]).publicKey;
    return verify("RSA-SHA256", Buffer.from(`${bits[0]}.${bits[1]}`), key, Buffer.from(bits[2], "base64url")) ? body : null;
  } catch {
    return null;
  }
}

/** The logged-in student behind a request, or null. */
export async function whoIs(request: Request): Promise<Who | null> {
  const token = /^Bearer (\S+)$/.exec(request.headers.get("authorization") ?? "")?.[1];
  return token ? readToken(token) : null;
}

export const isAdminEmail = (email?: string) => createHash("sha256").update((email ?? "").trim().toLowerCase()).digest("hex") === ADMIN;

/** Forms and counters are only for pages of this website. */
export function fromElsewhere(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host !== request.headers.get("host");
  } catch {
    return true;
  }
}

/** null when the request comes from the admin, otherwise the answer to send back. */
export async function notAdmin(request: Request): Promise<Response | null> {
  const who = await whoIs(request);
  if (!who) return answer({ error: "login", text: "Please log in again." }, 401);
  if (!isAdminEmail(who.email)) return answer({ error: "not-admin", text: "This account is not the admin." }, 403);
  // Anyone can type an address when making a password account, so it only counts after it is proven.
  if (who.email_verified !== true) return answer({ error: "not-verified", text: "Log in with “Continue with Google” to open the admin panel." }, 403);
  return null;
}

export const answer = (data: unknown, status = 200) => Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
