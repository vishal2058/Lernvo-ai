"use client";

import { useMemo, useState } from "react";
import type { All, Store } from "./store";
import { AIcon, Bars, Head, howLong, indiaDay, Loaded, n, pageName, s, Tabs, when, type AdminIcon, type Row } from "./parts";

type Go = (hash: string) => void;

/** The last days in order, with empty days filled in. */
function lastDays(o: All, count: number) {
  const signups = new Map<string, number>();
  for (const p of o.students) signups.set(indiaDay(p.created), (signups.get(indiaDay(p.created)) ?? 0) + 1);
  const by = new Map(o.days.map((d) => [d.id, d]));
  const end = Date.parse(`${o.today}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => {
    const id = new Date(end - (count - 1 - i) * 86400000).toISOString().slice(0, 10);
    return { id, d: by.get(id), signups: signups.get(id) ?? 0 };
  });
}
const total = (rows: Row[], key: string, name: (k: string) => string = (k) => k): [string, number][] => {
  const sum = new Map<string, number>();
  for (const r of rows) for (const [k, v] of Object.entries((r[key] ?? {}) as Record<string, number>)) sum.set(name(k), (sum.get(name(k)) ?? 0) + v);
  return [...sum].sort((a, b) => b[1] - a[1]);
};

function Chart({ o, count }: { o: All; count: number }) {
  const days = useMemo(() => lastDays(o, count), [o, count]);
  const [at, setAt] = useState<number | null>(null);
  const top = Math.max(4, ...days.map((x) => n(x.d?.visits)));
  const shown = days[at ?? days.length - 1];
  const label = (id: string) => new Date(`${id}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
  return (
    <div className="ad-chart">
      <p>
        <b>{shown.id === o.today ? "Today" : label(shown.id)}</b> {n(shown.d?.visits)} visits, {howLong(n(shown.d?.seconds))} in total{shown.signups ? `, ${shown.signups} new ${shown.signups === 1 ? "student" : "students"}` : ""}
      </p>
      <div onMouseLeave={() => setAt(null)}>
        {days.map((x, i) => (
          <button key={x.id} aria-label={`${label(x.id)}: ${n(x.d?.visits)} visits`} className={(at ?? days.length - 1) === i ? "on" : ""} onMouseEnter={() => setAt(i)} onFocus={() => setAt(i)} onClick={() => setAt(i)}>
            <i style={{ height: `${Math.max(2, (n(x.d?.visits) / top) * 100)}%` }} />
          </button>
        ))}
      </div>
      <footer><span>{label(days[0].id)}</span><span>Today</span></footer>
    </div>
  );
}

export function VisitList({ visits, now, onStudent }: { visits: Row[]; now: number; onStudent?: Go }) {
  if (!visits.length) return <p className="ad-help">No visits yet.</p>;
  return (
    <ul className="ad-visits">
      {visits.map((v) => {
        const trail = (v.trail as string[] | undefined) ?? [];
        const live = now - n(v.last) < 180000;
        return (
          <li key={v.id}>
            <p>
              {v.who && onStudent ? <button onClick={() => onStudent(`students/${s(v.uid)}`)}>{s(v.who)}</button> : <b>{s(v.who) || (v.first ? "New visitor" : "Visitor")}</b>}
              {live && <em>On your website now</em>}
              <time>{live ? "" : when(n(v.last), now)}</time>
            </p>
            <p>{howLong(n(v.seconds))}, {v.phone ? "phone" : "computer"}, {s(v.from) === "Direct" || !v.from ? "opened the address directly" : `from ${s(v.from)}`}</p>
            <p className="trail">{trail.slice(0, 7).map(pageName).join(", then ")}{trail.length > 7 && ` and ${trail.length - 7} more`}</p>
          </li>
        );
      })}
    </ul>
  );
}

const QUICK: { icon: AdminIcon; text: string; to: string }[] = [
  { icon: "certificates", text: "Make workshop certificates", to: "certificates/make" },
  { icon: "workshops", text: "Add or change a workshop", to: "website/workshops" },
  { icon: "posts", text: "Write an article", to: "website/posts" },
  { icon: "photos", text: "Add workshop photos", to: "website/photos" },
  { icon: "phone", text: "Change email or phone", to: "website/site/contact" },
  { icon: "control", text: "Show or hide parts of the website", to: "website/control" },
];

export function Home({ from, name, go }: { from: Store; name: string; go: Go }) {
  const hour = new Date().getHours();
  return (
    <>
      <Head title={`Good ${hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"}, ${name}`} text={new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })} />
      <Loaded from={from}>
        {(o) => {
          const today = o.days.find((d) => d.id === o.today);
          const fresh = o.students.filter((p) => indiaDay(p.created) === o.today).length;
          const requests = o.requests.filter((r) => r.status === "new").length;
          const waiting = o.certificates.filter((c) => c.status === "waiting").length;
          const newest = [...o.students].sort((a, b) => b.created - a.created).slice(0, 5);
          return (
            <div className="ad-stack">
              <section className={`ad-todo ${requests + waiting ? "" : "calm"}`}>
                <h2>{requests + waiting ? "Waiting for you" : "Nothing is waiting for you"}</h2>
                {!(requests + waiting) && <p>All requests and certificates are done.</p>}
                {requests > 0 && <a href="#requests"><AIcon name="requests" /><b>{requests}</b><span>new {requests === 1 ? "request" : "requests"} from colleges and companies</span><i>Open</i></a>}
                {waiting > 0 && <a href="#certificates"><AIcon name="certificates" /><b>{waiting}</b><span>{waiting === 1 ? "certificate" : "certificates"} to check</span><i>Open</i></a>}
              </section>
              <dl className="ad-tiles">
                <button onClick={() => go("visitors")}><dt>Visits today</dt><dd>{n(today?.visits)}</dd><small>{n(today?.newPeople)} new visitors</small></button>
                <button onClick={() => go("visitors")}><dt>Time on website today</dt><dd>{howLong(n(today?.seconds))}</dd><small>{today && n(today.visits) ? `${howLong(n(today.seconds) / n(today.visits))} for each visit` : "No visits yet"}</small></button>
                <button onClick={() => go("students")}><dt>Students</dt><dd>{o.students.length}</dd><small>{fresh ? `${fresh} new today` : "No new ones today"}</small></button>
              </dl>
              <section>
                <h2 className="ad-h2">What do you want to do?</h2>
                <ul className="ad-quick">{QUICK.map((x) => <li key={x.to}><a href={`#${x.to}`}><AIcon name={x.icon} />{x.text}</a></li>)}</ul>
              </section>
              <section className="ad-card">
                <h2>Visits in the last 14 days</h2>
                <Chart o={o} count={14} />
              </section>
              <div className="ad-two">
                <section className="ad-card">
                  <h2>Who is visiting</h2>
                  <VisitList visits={o.visits.slice(0, 5)} now={from.at} onStudent={go} />
                  <button className="ad-more" onClick={() => go("visitors")}>See all visits</button>
                </section>
                <section className="ad-card">
                  <h2>Newest students</h2>
                  {newest.length ? (
                    <ul className="ad-people">
                      {newest.map((p) => (
                        <li key={p.id}><button onClick={() => go(`students/${p.id}`)}><b>{p.name || p.email}</b><small>{when(p.created, from.at)}</small></button></li>
                      ))}
                    </ul>
                  ) : <p className="ad-help">No students yet.</p>}
                </section>
              </div>
            </div>
          );
        }}
      </Loaded>
    </>
  );
}

export function Visitors({ from, go }: { from: Store; go: Go }) {
  const [span, setSpan] = useState<"7" | "30">("7");
  return (
    <>
      <Head title="Visitors" text="People without a login are counted without a name. Students are named only if they said yes.">
        <Tabs label="Time" now={span} onPick={setSpan} list={[["7", "7 days"], ["30", "30 days"]]} />
      </Head>
      <Loaded from={from}>
        {(o) => {
          const rows = lastDays(o, Number(span)).flatMap((x) => (x.d ? [x.d] : []));
          const sum = (k: string) => rows.reduce((t, r) => t + n(r[k]), 0);
          const visits = sum("visits");
          return (
            <div className="ad-stack">
              <dl className="ad-tiles">
                <div><dt>Visits</dt><dd>{visits}</dd><small>{sum("newPeople")} new visitors</small></div>
                <div><dt>Average time</dt><dd>{howLong(visits ? sum("seconds") / visits : 0)}</dd><small>for each visit</small></div>
                <div><dt>On a phone</dt><dd>{visits ? Math.round((sum("phone") / visits) * 100) : 0}%</dd><small>the rest use a computer</small></div>
              </dl>
              <section className="ad-card"><h2>Visits by day</h2><Chart o={o} count={Number(span)} /></section>
              <div className="ad-two">
                <section className="ad-card"><h2>Pages people open</h2><Bars rows={total(rows, "pages", pageName).slice(0, 10)} empty="No pages yet." /></section>
                <section className="ad-card"><h2>Where they come from</h2><Bars rows={total(rows, "from", (k) => (k === "Direct" ? "Typed or saved address" : k))} empty="Nothing yet." /></section>
              </div>
              <section className="ad-card"><h2>Latest visits</h2><VisitList visits={o.visits} now={from.at} onStudent={go} /></section>
            </div>
          );
        }}
      </Loaded>
    </>
  );
}
