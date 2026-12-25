import { connection } from "next/server";
import { answer } from "@/lib/admin/auth";
import { isLocked } from "@/lib/server/content";
import { DriveError, driveData } from "@/lib/server/drive";

/** Which parts are connected, in one word each. It shows no data and no key. */
export async function GET() {
  await connection();
  const [firebase, drive] = await Promise.all([
    isLocked().then((ok) => (ok ? "working" : "open, add the rules"), () => "error"),
    driveData({ op: "read", path: "status/none" }).then(() => "working", (e) => (e instanceof DriveError ? e.message : "error")),
  ]);
  return answer({ firebase, drive });
}
