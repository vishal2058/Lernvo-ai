import { bad, bodyOf, forAdmin, ID } from "@/lib/server/admin";
import { remove, save, text } from "@/lib/server/firebase";

export const POST = forAdmin(async (request) => {
  const b = await bodyOf(request);
  const id = String(b.id ?? "");
  if (!ID.test(id)) return bad("Unknown request.");
  if (b.do === "delete") {
    await remove([`requests/${id}`]);
    return { ok: true };
  }
  const status = String(b.status ?? "");
  if (!["new", "talking", "booked", "closed"].includes(status)) return bad("Unknown status.");
  await save([{ path: `requests/${id}`, set: { status, note: text(b.note, 1000) }, onlyIf: "there" }]);
  return { ok: true };
});
