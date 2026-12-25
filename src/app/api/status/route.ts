import { connection } from "next/server";
import { headers } from "next/headers";
import { answer } from "@/lib/admin/auth";
import { isSetUp } from "@/lib/admin/github";
import { driveReady } from "@/lib/server/drive";
import { hasLogins } from "@/lib/server/firebase";

/** Which parts are connected. Only yes or no and the public name of this Vercel project: never a key. */
export async function GET() {
  await connection();
  const token = (await headers()).get("x-vercel-oidc-token") ?? process.env.VERCEL_OIDC_TOKEN ?? "";
  let id: { iss?: string; sub?: string; aud?: string } | null = null;
  try {
    const { iss, sub, aud } = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    id = { iss, sub, aud };
  } catch {}
  return answer({ drive: driveReady(), github: isSetUp(), firebase: hasLogins(), id });
}
