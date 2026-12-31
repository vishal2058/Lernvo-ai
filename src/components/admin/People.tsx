"use client";

import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { CHAPTERS } from "@/lib/python-course/info";
import { AIcon, Bars, Head, howLong, Initial, Loaded, n, pageName, s, saveList, Tabs, useLoad, when, whenIn, type Row } from "./parts";
import { VisitList } from "./Visits";
import { STATUS, type Cert } from "./Certificates";
import { post, type Store } from "./store";
import { useUi } from "./ui";

export type Student = { id: string; name: string; email: string; photo: string; created: number; last: number; blocked: boolean; google: boolean; admin: boolean; saved: boolean; seen: number; seconds: number; visits: number; chapters: number };
type Go = (hash: string) => void;
const WEEK = 7 * 86400000;

export function Students({ from, go }: { from: Store; go: Go }) {
  const [most, setMost] = useState(60);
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
              {rows.slice(0, most).map((p) => (
                <li key={p.id}>
                  <button className="ad-row" onClick={() => go(`students/${p.id}`)}>
                    <Initial name={p.name || p.email} photo={p.photo} />
                    <span className="ad-row-name">
                      <b>{p.name || p.email}</b>
                      <small>{p.name ? p.email : `Joined ${whenIn(p.created, now)}`}</small>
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
            {rows.length > most && <button className="ad-btn line wide" onClick={() => setMost(most + 200)}>Show more ({rows.length - most} left)</button>}
          </>
        );
      }}
    </Loaded>
  );
}

type Detail = { student: Student; activity: Row | null; visits: Row[]; certificates: Cert[] };

export function OneStudent({ user, id, go, all }: { user: User; id: string; go: Go; all: Store }) {
  const from = useLoad<Detail>(user, `students?id=${encodeURIComponent(id)}`);
  const { ask, tell } = useUi();
  const [busy, setBusy] = useState(false);
  // The list already knows most of it, so the page is there at once.
  const p = all.data?.students.find((x) => x.id === id) ?? from.data?.student;
  const a = from.data?.activity;
  const act = async (what: "block" | "unblock" | "delete") => {
    if (!p) return;
    const name = p.name || p.email;
    if (what === "block" && (await ask({ title: `Block ${name}?`, danger: true, yes: "Block student", points: ["They cannot log in any more.", "Nothing is deleted. Their progress and certificates stay.", "You can unblock them here at any time."] })) === null) return;
    if (what === "delete" && (await ask({ title: `Delete the account of ${name}?`, danger: true, yes: "Delete forever", points: ["The account and all saved activity are deleted.", "This cannot be undone. Nobody can bring it back.", "Certificates stay and can still be checked."] })) === null) return;
    setBusy(true);
    try {
      await post(user, "students", { id, do: what });
      tell(what === "delete" ? "Account deleted" : what === "block" ? "Student blocked" : "Student unblocked");
      if (what === "delete") go("students");
      await Promise.all([all.load(), what === "delete" ? null : from.load()]);
    } catch (e) {
      tell((e as Error).message, true);
    }
    setBusy(false);
  };
  const pages = Object.entries((a?.pages ?? {}) as Record<string, number>).map(([k, v]) => [pageName(k), v] as [string, number]).sort((x, y) => y[1] - x[1]).slice(0, 8);
  const now = from.at || all.at;
  return (
    <>
      <button className="ad-back" onClick={() => go("students")}><AIcon name="back" />Students</button>
      <div className="ad-stack">
        {p && (
          <div className="ad-who">
            <Initial name={p.name || p.email} photo={p.photo} />
            <div>
              <h1>{p.name || p.email}</h1>
              <p><a href={`mailto:${p.email}`}>{p.email}</a></p>
              <p>Joined {whenIn(p.created, now)}. Last login {whenIn(p.last, now)}.{p.blocked && " This student is blocked."}</p>
            </div>
          </div>
        )}
        <Loaded from={from}>
          {({ visits, certificates }) => (
            <>
              {a ? (
                <>
                  <dl className="ad-tiles">
                    <div><dt>Total time</dt><dd>{howLong(n(a.seconds))}</dd><small>in {n(a.visits)} visits</small></div>
                    <div><dt>Python course</dt><dd>{n(a.chapters)} of {CHAPTERS}</dd><small>chapters done</small></div>
                    <div><dt>Final test</dt><dd>{n(a.exam) ? `${n(a.exam)} of ${CHAPTERS}` : "Not yet"}</dd><small>last on {pageName(s(a.page) || "/")}</small></div>
                  </dl>
                  <div className="ad-two">
                    <section className="ad-card"><h2>Where the time goes</h2><Bars rows={pages} unit={howLong} empty="Nothing yet." /></section>
                    <section className="ad-card"><h2>Latest visits</h2><VisitList visits={visits.slice(0, 8)} now={now} /></section>
                  </div>
                </>
              ) : <div className="ad-none">This student has not agreed to save learning activity, so time and pages are not shown. You can still see the account and certificates.</div>}
              {certificates.length > 0 && (
                <section className="ad-card">
                  <h2>Certificates</h2>
                  <ul className="ad-people">{certificates.map((c) => <li key={c.id}><button onClick={() => go("certificates")}><b>{c.title}</b><small>{STATUS[c.status]}</small></button></li>)}</ul>
                </section>
              )}
            </>
          )}
        </Loaded>
        {p && !p.admin && (all.data?.logins ? (
          <section className="ad-card ad-risk">
            <h2>Careful with these</h2>
            <div><p><b>{p.blocked ? "Unblock" : "Block"}</b>{p.blocked ? "The student can log in again." : "The student cannot log in until you unblock them."}</p><button className="ad-btn line" disabled={busy} onClick={() => void act(p.blocked ? "unblock" : "block")}>{p.blocked ? "Unblock" : "Block"}</button></div>
            <div><p><b>Delete account</b>Removes the login and all saved activity forever.</p><button className="ad-btn danger" disabled={busy} onClick={() => void act("delete")}>Delete account</button></div>
          </section>
        ) : all.data && (
          <p className="ad-help">To block or delete this account, open <a className="ad-link" href="https://console.firebase.google.com/project/lernvo-ai-9c429/authentication/users" target="_blank" rel="noopener">Authentication in Firebase</a> and search for the email. It works from this page only after a Firebase key is added in Vercel.</p>
        ))}
      </div>
    </>
  );
}

export type Req = { id: string; company: boolean; name: string; post: string; place: string; phone: string; topic: string; count: string; at: number; status: ReqStatus; note: string };
type ReqStatus = "new" | "talking" | "booked" | "closed";
const REQ: [ReqStatus, string][] = [["new", "New"], ["talking", "Talking"], ["booked", "Booked"], ["closed", "Closed"]];

export function Requests({ user, from }: { user: User; from: Store }) {
  const [show, setShow] = useState<ReqStatus | "all">("all");
  const { ask, tell } = useUi();
  const save = async (r: Req, change: Partial<Req>, done: string) => {
    const next = { ...r, ...change };
    const put = (x: Req) => (d: NonNullable<Store["data"]>) => ({ ...d, requests: d.requests.map((y) => (y.id === x.id ? x : y)) });
    try {
      tell(done);
      await from.change(put(next), put(r), () => post(user, "requests", { id: r.id, status: next.status, note: next.note }));
    } catch (e) {
      tell(`Not saved. ${(e as Error).message}`, true);
    }
  };
  const drop = async (r: Req) => {
    if ((await ask({ title: `Delete the request from ${r.place}?`, danger: true, yes: "Delete request", points: ["The name, phone number and your note are deleted.", "This cannot be undone.", "If you only want it out of the way, choose “Closed” instead."] })) === null) return;
    try {
      await from.change((d) => ({ ...d, requests: d.requests.filter((x) => x.id !== r.id) }), (d) => ({ ...d, requests: [...d.requests, r].sort((a, b) => b.at - a.at) }), () => post(user, "requests", { id: r.id, do: "delete" }));
      tell("Request deleted");
    } catch (e) {
      tell(`Not deleted. ${(e as Error).message}`, true);
    }
  };
  return (
    <>
      <Head title="Requests" text="Colleges and companies that filled in the form on your website. Call them, then mark how it is going." />
      <Loaded from={from}>
        {({ requests }) => {
          const rows = requests.filter((r) => show === "all" || r.status === show);
          return (
            <>
              <Tabs label="Which requests" now={show} onPick={setShow} list={[["all", "All", requests.length], ...REQ.map(([k, l]) => [k, l, requests.filter((r) => r.status === k).length] as const)]} />
              {!rows.length && <div className="ad-none">{requests.length ? "No requests here." : "No requests yet. When a college fills in the form, it appears here."}</div>}
              <div className="ad-stack">{rows.map((r) => <OneRequest key={r.id} r={r} now={from.at} onSave={save} onDrop={drop} />)}</div>
            </>
          );
        }}
      </Loaded>
    </>
  );
}

/** WhatsApp needs the country code. Ten digits, or a 0 in front of them, is a number in India. */
const whatsapp = (phone: string) => {
  const d = phone.replace(/\D/g, "").replace(/^0+/, "");
  return d.length === 10 ? `91${d}` : d;
};

function OneRequest({ r, now, onSave, onDrop }: { r: Req; now: number; onSave: (r: Req, change: Partial<Req>, done: string) => Promise<void>; onDrop: (r: Req) => Promise<void> }) {
  const [note, setNote] = useState(r.note);
  // A note from another phone is shown, unless something is being written here.
  const [seen, setSeen] = useState(r.note);
  if (seen !== r.note) {
    setSeen(r.note);
    if (note === seen) setNote(r.note);
  }
  const fresh = note.trim() !== r.note;
  useEffect(() => {
    if (!fresh) return;
    const stay = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", stay);
    return () => removeEventListener("beforeunload", stay);
  }, [fresh]);
  return (
    <article className="ad-card ad-req" data-is={r.status}>
      <header>
        <div><h2>{r.place}</h2><p>{r.name}{r.post && `, ${r.post}`}</p></div>
        <time>{when(r.at, now)}</time>
      </header>
      <p>{r.topic || "Topic not chosen"}{r.count && ` for ${r.count} ${r.company ? "people" : "students"}`}. {r.company ? "Company" : "College"}.</p>
      <div className="ad-acts">
        <a className="ad-btn full" href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}><AIcon name="phone" />Call {r.phone}</a>
        <a className="ad-btn line" href={`https://wa.me/${whatsapp(r.phone)}`} target="_blank" rel="noopener">WhatsApp</a>
        <button className="ad-btn plain" onClick={() => void onDrop(r)}>Delete</button>
      </div>
      <div className="ad-steps" role="group" aria-label="How is it going?">
        {REQ.map(([k, l]) => <button key={k} aria-pressed={r.status === k} data-is={k} onClick={() => r.status !== k && void onSave(r, { status: k }, `Marked as ${l.toLowerCase()}`)}>{l}</button>)}
      </div>
      <label>Your note<textarea rows={2} maxLength={1000} value={note} placeholder="For example: call again on Monday" onChange={(e) => setNote(e.target.value)} /></label>
      {fresh && <button className="ad-btn full start" onClick={() => void onSave(r, { note: note.trim() }, "Note saved")}>Save note</button>}
    </article>
  );
}
