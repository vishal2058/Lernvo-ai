import { revalidateTag } from "next/cache";
import { answer, notAdmin } from "@/lib/admin/auth";
import { TAG } from "@/lib/content";
import { publish } from "@/lib/server/content";

const isMap = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

/** Saves in Firebase and clears the cache, so visitors get the new pages at once. */
export async function POST(request: Request) {
  const no = await notAdmin(request);
  if (no) return no;
  const body: unknown = await request.json().catch(() => null);
  if (!isMap(body) || !isMap(body.changes) || !isMap(body.base)) return answer({ error: "bad", text: "The request was not complete." }, 400);
  try {
    // The database checks this login once more with its own rules.
    const token = request.headers.get("authorization")!.replace(/^Bearer /, "");
    const done = await publish(body.changes, body.base, token);
    if (!done.ok) return answer({ error: done.code ?? "no", text: done.text, bad: done.bad }, done.status);
    revalidateTag(TAG, { expire: 0 });
    return answer(done);
  } catch (e) {
    console.error("publish", e instanceof Error ? e.message : e);
    return answer({ error: "server", text: "Firebase could not be reached. Try again in a minute. Your changes are still here." }, 502);
  }
}
