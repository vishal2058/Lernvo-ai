import { isAdminEmail } from "@/lib/admin/auth";
import { bad, bodyOf, forAdmin, ID } from "@/lib/server/admin";
import { toCert } from "@/lib/server/certificates";
import { account, accounts, deleteAccount, find, hasLogins, read, remove, setBlocked } from "@/lib/server/firebase";

export const GET = forAdmin(async (request) => {
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    const [people, active] = await Promise.all([accounts(), find("students", { order: "-last", limit: 1000 })]);
    const by = new Map(active.map((a) => [a.id, a]));
    return {
      students: people.map((p) => {
        const a = by.get(p.id);
        return { ...p, admin: isAdminEmail(p.email), saved: Boolean(a), seen: Math.max(p.last, Number(a?.last ?? 0)), seconds: Number(a?.seconds ?? 0), visits: Number(a?.visits ?? 0), chapters: Number(a?.chapters ?? 0) };
      }),
    };
  }
  if (!ID.test(id)) return bad("Unknown student.");
  const [who, activity, visits, certs] = await Promise.all([account(id), read(`students/${id}`), find("visits", { where: ["uid", "EQUAL", id], limit: 300 }), find("certificates", { where: ["uid", "EQUAL", id], limit: 20 })]);
  if (!who) return bad("This student is not there any more.");
  return { student: { ...who, admin: isAdminEmail(who.email) }, activity, visits: visits.sort((a, b) => Number(b.last) - Number(a.last)).slice(0, 30), certificates: certs.map(toCert) };
});

export const POST = forAdmin(async (request) => {
  const b = await bodyOf(request);
  const id = String(b.id ?? "");
  if (!ID.test(id)) return bad("Unknown student.");
  const who = await account(id);
  if (!who) return bad("This student is not there any more.");
  if (isAdminEmail(who.email)) return bad("You cannot do this to your own admin account.");
  if (!hasLogins()) return bad("Blocking and deleting logins needs the Firebase key. Until then, do it in the Firebase console, under Authentication.");
  if (b.do === "block" || b.do === "unblock") {
    await setBlocked(id, b.do === "block");
    return { ok: true };
  }
  if (b.do === "delete") {
    const visits = await find("visits", { where: ["uid", "EQUAL", id], limit: 1000 });
    await remove([`students/${id}`, `choices/${id}`, ...visits.map((v) => `visits/${v.id}`)]);
    await deleteAccount(id);
    return { ok: true };
  }
  return bad("Unknown action.");
});
