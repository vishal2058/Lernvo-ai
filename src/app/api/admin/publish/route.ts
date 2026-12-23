import { answer, notAdmin } from "@/lib/admin/auth";
import { explain, isSetUp, publish, type Publish } from "@/lib/admin/github";

const isMap = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

export async function POST(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  if (!isSetUp()) return answer({ error: "setup", text: "The GitHub key is not set yet." }, 503);
  const body: unknown = await request.json().catch(() => null);
  if (!isMap(body) || !isMap(body.changes) || !isMap(body.base) || !Array.isArray(body.images)) return answer({ error: "bad", text: "The request was not complete." }, 400);
  const images = body.images.filter(
    (i): i is Publish["images"][number] => isMap(i) && /^\/uploads\/\d{4}\/[a-z0-9-]+\.(webp|png|jpg)$/.test(String(i.path)) && /^[0-9a-f]{40}$/.test(String(i.sha))
  );
  try {
    const done = await publish({ changes: body.changes, base: body.base as Record<string, string>, images });
    return done.ok ? answer(done) : answer({ error: "no", text: done.text, bad: done.bad }, done.status);
  } catch (e) {
    const { text, status } = explain(e);
    return answer({ error: "github", text }, status);
  }
}
