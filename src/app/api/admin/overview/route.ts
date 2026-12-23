import { accounts, find, forgetOldVisits, indiaDay } from "@/lib/server/firebase";
import { forAdmin } from "@/lib/server/admin";

export const GET = forAdmin(async () => {
  const now = Date.now();
  const [days, visits, waiting, requests, people] = await Promise.all([
    find("days", { order: "-at", limit: 31 }),
    find("visits", { order: "-last", limit: 60 }),
    find("certificates", { where: ["status", "EQUAL", "waiting"], limit: 200 }),
    find("requests", { where: ["status", "EQUAL", "new"], limit: 200 }),
    accounts(),
  ]);
  // Old single visits are removed, as the privacy page promises.
  await forgetOldVisits();
  const names = new Map(people.map((p) => [p.id, p.name || p.email]));
  return {
    today: indiaDay(now),
    days,
    visits: visits.map((v) => ({ ...v, who: names.get(String(v.uid ?? "")) ?? "" })),
    waiting: waiting.length,
    requests: requests.length,
    students: people.length,
    signups: people.map((p) => p.created).filter((t) => t > now - 31 * 86400000).map((t) => indiaDay(t)),
    newest: [...people].sort((a, b) => b.created - a.created).slice(0, 5).map(({ id, name, email, created }) => ({ id, name, email, created })),
  };
});
