import { answer } from "@/lib/admin/auth";
import { isSetUp } from "@/lib/admin/github";
import { DriveError, driveData } from "@/lib/server/drive";

/** Which parts are connected, in one word each. It shows no data and no key. */
export async function GET() {
  const drive = await driveData({ op: "read", path: "status/none" }).then(() => "working", (e) => (e instanceof DriveError ? e.message : "error"));
  return answer({ drive, github: isSetUp() ? "working" : "setup" });
}
