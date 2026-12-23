import { randomBytes } from "node:crypto";
import { answer, fromElsewhere } from "@/lib/admin/auth";
import { hasStorage, save, text } from "@/lib/server/firebase";

/** A request from the form on the front page. `off` tells the form to open the visitor's email app instead. */
export async function POST(request: Request) {
  if (fromElsewhere(request)) return answer({ error: "bad" }, 400);
  if (!hasStorage()) return answer({ off: true });
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  // A field people cannot see. Only robots fill it in.
  if (text(b.website, 10)) return answer({ ok: true });
  const item = { company: b.company === true, name: text(b.name, 80), post: text(b.post, 80), place: text(b.place, 140), phone: text(b.phone, 24), topic: text(b.topic, 80), count: text(b.count, 10) };
  if (!item.name || !item.place || item.phone.replace(/\D/g, "").length < 7) return answer({ error: "bad" }, 400);
  try {
    await save([{ path: `requests/${Date.now().toString(36)}${randomBytes(5).toString("hex")}`, set: { ...item, at: Date.now(), status: "new", note: "" }, whole: true, onlyIf: "new" }]);
    return answer({ ok: true });
  } catch (e) {
    console.error("enquiry", e instanceof Error ? e.message : e);
    return answer({ off: true });
  }
}
