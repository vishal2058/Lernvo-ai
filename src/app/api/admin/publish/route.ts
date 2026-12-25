import { answer, notAdmin } from "@/lib/admin/auth";
import { explain, isSetUp, publish } from "@/lib/admin/github";

const isMap = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

export async function POST(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  if (!isSetUp()) return answer({ error: "setup", text: "The GitHub key is not set yet." }, 503);
  const body: unknown = await request.json().catch(() => null);
  if (!isMap(body) || !isMap(body.changes) || !isMap(body.base)) return answer({ error: "bad", text: "The request was not complete." }, 400);
  try {
    const done = await publish({ changes: body.changes, base: body.base as Record<string, string> });
    return done.ok ? answer(done) : answer({ error: "no", text: done.text, bad: done.bad }, done.status);
  } catch (e) {
    const { text, status } = explain(e);
    return answer({ error: "github", text }, status);
  }
}
