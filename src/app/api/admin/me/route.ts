import { answer, notAdmin } from "@/lib/admin/auth";

/** Tells the dashboard whether to show the admin link. */
export async function GET(request: Request) {
  return answer({ admin: !(await notAdmin(request)) });
}
