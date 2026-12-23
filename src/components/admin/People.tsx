"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { CHAPTERS } from "@/lib/python-course/info";
import { call } from "./api";
import { Bars, Head, howLong, Initial, Loaded, n, pageName, s, saveList, Tabs, useLoad, when, type Row } from "./parts";
import { VisitList } from "./Visits";
import { STATUS, type Cert } from "./Certificates";

type Student = { id: string; name: string; email: string; photo: string; created: number; last: number; blocked: boolean; google: boolean; admin: boolean; saved: boolean; seen: number; seconds: number; visits: number; chapters: number };
type Go = (hash: string) => void;
const WEEK = 7 * 86400000;

export function Students({ user, go }: { user: User; go: Go }) {
  const from = useLoad<{ students: Student[] }>(user, "students");
  const [find, setFind] = useState("");
  const [show, setShow] = useState<"all" | "active" | "new" | "blocked">("all");
  return (
    <Loaded from={from}>
      {({ students }) => {
        const now = from.at;
        const kinds = { all: () => true, active: (p: Student) => now - p.seen < WEEK, new: (p: Student) => now - p.created < WEEK, blocked: (p: Student) => p.blocked };
        const q = find.trim().toLowerCase();
        const rows = students.filter(kinds[show]).filter((p) => !q || `${p.name} ${p.email}`.toLowerCase().includes(q)).sort((a, b) => b.seen - a.seen);
        return (
          <>
            <Head title="Students" text="Everyone who made an account on your website.">
              <button className="ad-btn line" disabled={!rows.length} onClick={() => saveList("Lernvo students.csv", [["Name", "Email", "Joined", "Last seen", "Time (minutes)", "Visits", "Python chapters"], ...rows.map((p) => [p.name, p.email, new Date(p.created).toLocaleDateString("en-IN"), new Date(p.seen).toLocaleDateString("en-IN"), Math.round(p.seconds / 60), p.visits, p.chapters])])}>
                Download list
              </button>
            </Head>
            <input className="ad-find" type="search" placeholder="Search by name or email" aria-label="Search" value={find} onChange={(e) => setFind(e.target.value)} />
            <Tabs label="Which students" now={show} onPick={setShow} list={[["all", "All", students.length], ["active", "Active this week", students.filter(kinds.active).length], ["new", "New this week", students.filter(kinds.new).length], ["blocked", "Blocked", students.filter(kinds.blocked).length]]} />
            {!rows.length && <div className="ad-none">No students here.</div>}
            <ul className="ad-list">
              {rows.slice(0, 300).map((p) => (
                <li key={p.id}>
                  <button className="ad-row" onClick={() => go(`students/${p.id}`)}>
                    <Initial name={p.name || p.email} photo={p.photo} />
                    <span className="ad-row-name">
                      <b>{p.name || p.email}</b>
                      <small>{p.name ? p.email : `Joined ${when(p.created, now)}`}</small>
                    </span>
                    {p.admin ? <em className="ok">You</em> : p.blocked ? <em>Blocked</em> : null}
                    <span className="ad-row-end">
                      <b>{p.saved ? howLong(p.seconds) : "Not saved"}</b>
                      <small>{when(p.seen, now)}</small>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            {rows.length > 300 && <p className="ad-help">Showing the latest 300. Use the search to find others.</p>}
          </>
        );
      }}
    </Loaded>
  );
}

type Detail = { student: Student; activity: Row | null; visits: Row[]; certificates: Cert[] };

export function OneStudent({ user, id, go }: { user: User; id: string; go: Go }) {
  const from = useLoad<Detail>(user, `students?id=${encodeURIComponent(id)}`);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const act = async (what: "block" | "unblock" | "delete") => {
    setBusy(true);
    setText("");
    try {
      await call(user, "students", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, do: what }) });
      if (what === "delete") go("students");
      else await from.load();
    } catch (e) {
      setText((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <>
      <button className="ad-back" onClick={() => go("students")}>← Students</button>
      <Loaded from={from}>
        {({ student: p, activity: a, visits, certificates }) => {
          const pages = Object.entries((a?.pages ?? {}) as Record<string, number>).map(([k, v]) => [pageName(k), v] as [string, number]).sort((x, y) => y[1] - x[1]).slice(0, 8);
          return (
            <div className="ad-stack">
              <div className="ad-who">
                <Initial name={p.name || p.email} photo={p.photo} />
                <div>
                  <h1>{p.name || p.email}</h1>
                  <p><a href={`mailto:${p.email}`}>{p.email}</a></p>
                  <p>Joined {when(p.created, from.at)}. Last login {when(p.last, from.at)}.{p.blocked && " This student is blocked."}</p>
                </div>
              </div>
              {a ? (
                <>
                  <dl className="ad-tiles">
                    <div><dt>Total time</dt><dd>{howLong(n(a.seconds))}</dd><small>in {n(a.visits)} visits</small></div>
                    <div><dt>Python course</dt><dd>{n(a.chapters)} of {CHAPTERS}</dd><small>chapters done</small></div>
                    <div><dt>Final test</dt><dd>{n(a.exam) ? `${n(a.exam)} of ${CHAPTERS}` : "Not yet"}</dd><small>last on {pageName(s(a.page) || "/")}</small></div>
                  </dl>
                  <div className="ad-two">
                    <section className="ad-card"><h2>Where the time goes</h2><Bars rows={pages} unit={howLong} empty="Nothing yet." /></section>
                    <section className="ad-card"><h2>Latest visits</h2><VisitList visits={visits.slice(0, 8)} now={from.at} /></section>
                  </div>
                </>
              ) : <div className="ad-none">This student has not agreed to save learning activity, so time and pages are not shown. You can still see the account and certificates.</div>}
              {certificates.length > 0 && (
                <section className="ad-card">
                  <h2>Certificates</h2>
                  <ul className="ad-people">{certificates.map((c) => <li key={c.id}><button onClick={() => go("certificates")}><b>{c.title}</b><small>{STATUS[c.status]}</small></button></li>)}</ul>
                </section>
              )}
              {!p.admin && (
                <div className="ad-acts">
                  <button className="ad-btn line" disabled={busy} onClick={() => { if (p.blocked || confirm("Block this student? They cannot log in until you unblock them.")) void act(p.blocked ? "unblock" : "block"); }}>{p.blocked ? "Unblock" : "Block"}</button>
                  <button className="ad-btn danger" disabled={busy} onClick={() => { if (confirm(`Delete the account of ${p.name || p.email} and all saved activity? This cannot be undone. Certificates stay.`)) void act("delete"); }}>Delete account</button>
                  <p role="alert" className="ad-error">{text}</p>
                </div>
              )}
            </div>
          );
        }}
      </Loaded>
    </>
  );
}

type Req = { id: string; company: boolean; name: string; post: string; place: string; phone: string; topic: string; count: string; at: number; status: ReqStatus; note: string };
type ReqStatus = "new" | "talking" | "booked" | "closed";
const REQ: [ReqStatus, string][] = [["new", "New"], ["talking", "Talking"], ["booked", "Booked"], ["closed", "Closed"]];

export function Requests({ user, onChange }: { user: User; onChange: () => void }) {
  const from = useLoad<{ requests: Req[] }>(user, "requests");
  const [show, setShow] = useState<ReqStatus | "all">("all");
  const [text, setText] = useState("");
  const send = async (r: Req, change: Partial<Req> | null) => {
    const before = from.data;
    const next = change ? { ...r, ...change } : null;
    from.setData((d) => d && { requests: next ? d.requests.map((x) => (x.id === r.id ? next : x)) : d.requests.filter((x) => x.id !== r.id) });
    setText("");
    try {
      await call(user, "requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next ? { id: r.id, status: next.status, note: next.note } : { id: r.id, do: "delete" }) });
      if (change?.status || !change) onChange();
    } catch (e) {
      from.setData(before);
      setText((e as Error).message);
    }
  };
  return (
    <>
      <Head title="Requests" text="Colleges and companies that filled in the form on your website." />
      <Loaded from={from}>
        {({ requests }) => (
          <>
            <Tabs label="Which requests" now={show} onPick={setShow} list={[["all", "All", requests.length], ...REQ.map(([k, l]) => [k, l, requests.filter((r) => r.status === k).length] as const)]} />
            <p role="alert" className="ad-error">{text}</p>
            {!requests.length && <div className="ad-none">No requests yet. When a college fills in the form, it appears here.</div>}
            <div className="ad-stack">
              {requests.filter((r) => show === "all" || r.status === show).map((r) => {
                const digits = r.phone.replace(/\D/g, "");
                return (
                  <article key={r.id} className="ad-card ad-req">
                    <header>
                      <div><h2>{r.place}</h2><p>{r.name}{r.post && `, ${r.post}`}</p></div>
                      <select aria-label="Status" value={r.status} data-is={r.status} onChange={(e) => send(r, { status: e.target.value as ReqStatus })}>{REQ.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                    </header>
                    <p>{r.topic || "Topic not chosen"}{r.count && ` for ${r.count} ${r.company ? "people" : "students"}`}. {r.company ? "Company" : "College"}, {when(r.at, from.at)}.</p>
                    <div className="ad-acts">
                      <a className="ad-btn full" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>Call {r.phone}</a>
                      <a className="ad-btn line" href={`https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`} target="_blank" rel="noopener">WhatsApp</a>
                      <button className="ad-btn plain" onClick={() => { if (confirm("Delete this request?")) void send(r, null); }}>Delete</button>
                    </div>
                    <label>Your note<textarea rows={2} defaultValue={r.note} placeholder="For example: call again on Monday" onBlur={(e) => { if (e.target.value.trim() !== r.note) void send(r, { note: e.target.value.trim() }); }} /></label>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </Loaded>
    </>
  );
}
