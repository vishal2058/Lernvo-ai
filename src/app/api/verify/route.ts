import { answer } from "@/lib/admin/auth";
import { isNumber, toCert } from "@/lib/server/certificates";
import { hasStorage, read } from "@/lib/server/firebase";

/** Anyone with a certificate number can check it. Only what is printed on the certificate is shown. */
export async function GET(request: Request) {
  const id = (new URL(request.url).searchParams.get("id") ?? "").trim().toUpperCase();
  if (!isNumber(id)) return answer({ found: false });
  if (!hasStorage()) return answer({ off: true });
  try {
    const d = await read(`certificates/${id}`);
    const c = d && toCert(d);
    if (!c || (c.status !== "approved" && c.status !== "cancelled")) return answer({ found: false });
    if (c.status === "cancelled") return answer({ found: true, cancelled: true });
    return answer({ found: true, certificate: { id: c.id, kind: c.kind, name: c.name, title: c.title, college: c.college, date: c.date, score: c.score } });
  } catch {
    return answer({ off: true });
  }
}
