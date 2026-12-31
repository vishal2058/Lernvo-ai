import { after } from "next/server";
import { isAdminEmail } from "@/lib/admin/auth";
import { forAdmin } from "@/lib/server/admin";
import { toCert } from "@/lib/server/certificates";
import { accounts, find, hasLogins, indiaDay, KEEP_DAYS, remove } from "@/lib/server/firebase";

/** Everything the daily screens of the admin panel show. It is one question to the storage, because each one takes a second or more. */
export const GET = forAdmin(async () => {
  const now = Date.now();
  const [days, visits, certificates, requests, active, people, old] = await Promise.all([
    find("days", { order: "-at", limit: 31 }),
    find("visits", { order: "-last", limit: 60 }),
    find("certificates", { order: "-asked", limit: 1000 }),
    find("requests", { order: "-at", limit: 500 }),
    find("students", { order: "-last", limit: 1000 }),
    accounts(),
    find("visits", { where: ["last", "LESS_THAN", now - KEEP_DAYS * 86400000], limit: 300 }),
  ]);
  // Old single visits are removed, as the privacy page promises. The admin does not wait for it.
  if (old.length) after(() => remove(old.map((v) => `visits/${v.id}`)).catch((e) => console.error("old visits", e)));
  const by = new Map(active.map((a) => [a.id, a]));
  const names = new Map(people.map((p) => [p.id, p.name || p.email]));
  return {
    today: indiaDay(now),
    logins: hasLogins(),
    days,
    visits: visits.map((v) => ({ ...v, who: names.get(String(v.uid ?? "")) ?? "" })),
    requests,
    // What is known about the student helps to decide.
    certificates: certificates.map(toCert).map((c) => ({ ...c, chapters: by.has(c.uid) ? Number(by.get(c.uid)!.chapters ?? 0) : null, seconds: by.has(c.uid) ? Number(by.get(c.uid)!.seconds ?? 0) : null })),
    students: people.map((p) => {
      const a = by.get(p.id);
      return { ...p, admin: isAdminEmail(p.email), saved: Boolean(a), seen: Math.max(p.last, Number(a?.last ?? 0)), seconds: Number(a?.seconds ?? 0), visits: Number(a?.visits ?? 0), chapters: Number(a?.chapters ?? 0) };
    }),
  };
});
