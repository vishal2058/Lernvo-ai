"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { drawCertificate } from "@/components/learn/certificate";
import { chapterCount, type CourseId } from "@/lib/lesson-courses";
import { call } from "./api";
import { Head, howLong, Loaded, Tabs, useLoad, when } from "./parts";

type Status = "waiting" | "approved" | "rejected" | "cancelled";
export type Cert = { id: string; kind: CourseId | "workshop"; name: string; title: string; college: string; date: string; score: number; status: Status; note: string; uid: string; email: string; asked: number; decided: number; chapters?: number | null; seconds?: number | null };
export const STATUS: Record<Status, string> = { waiting: "Waiting", approved: "Approved", rejected: "Not approved", cancelled: "Cancelled" };
type Go = (hash: string) => void;

const linkOf = (id: string) => `https://www.lernvoai.com/verify?id=${id}`;
async function download(c: Cert) {
  Object.assign(document.createElement("a"), { href: await drawCertificate(c), download: `${c.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")}-${c.id}.png` }).click();
}

export function Certificates({ user, go, onChange, workshops, colleges }: { user: User; go: Go; onChange: () => void; workshops: string[]; colleges: string[] }) {
  const from = useLoad<{ certificates: Cert[] }>(user, "certificates");
  const [show, setShow] = useState<Status | "all">("waiting");
  const [making, setMaking] = useState(false);
  const [find, setFind] = useState("");
  const put = (list: Cert[]) => from.setData((d) => d && { certificates: [...list.filter((c) => !d.certificates.some((x) => x.id === c.id)), ...d.certificates.map((x) => ({ ...x, ...list.find((c) => c.id === x.id) }))] });
  return (
    <>
      <Head title="Certificates" text="Check and approve certificates, or make them for a workshop.">
        <button className="ad-btn full" onClick={() => setMaking(!making)}>{making ? "Close" : "Make workshop certificates"}</button>
      </Head>
      <Loaded from={from}>
        {({ certificates }) => {
          const q = find.trim().toLowerCase();
          const rows = certificates.filter((c) => (q ? `${c.name} ${c.id} ${c.college} ${c.email}`.toLowerCase().includes(q) : show === "all" || c.status === show));
          return (
            <>
              {making && <Make user={user} workshops={workshops} colleges={colleges} onDone={(list) => put(list)} />}
              {certificates.length > 6 && <input className="ad-find" type="search" placeholder="Search by name, number or college" aria-label="Search" value={find} onChange={(e) => setFind(e.target.value)} />}
              {!q && <Tabs label="Which certificates" now={show} onPick={setShow} list={[...(Object.keys(STATUS) as Status[]).map((k) => [k, STATUS[k], certificates.filter((c) => c.status === k).length] as const), ["all", "All", certificates.length]]} />}
              {!rows.length && <div className="ad-none">{show === "waiting" && !q ? "Nothing is waiting. New certificates appear here when a student passes the final test." : "No certificates here."}</div>}
              <div className="ad-stack">{rows.slice(0, 200).map((c) => <One key={c.id} c={c} user={user} now={from.at} go={go} onChange={(x) => { put([x]); onChange(); }} />)}</div>
            </>
          );
        }}
      </Loaded>
    </>
  );
}

function One({ c, user, now, go, onChange }: { c: Cert; user: User; now: number; go: Go; onChange: (c: Cert) => void }) {
  const [name, setName] = useState(c.name);
  const [src, setSrc] = useState("");
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const decide = async (status: Status, note = "") => {
    setBusy(true);
    setText("");
    try {
      onChange((await call<{ certificate: Cert }>(user, "certificates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ do: "decide", id: c.id, status, name, note }) })).certificate);
      setSrc("");
    } catch (e) {
      setText((e as Error).message);
    }
    setBusy(false);
  };
  const look = async () => setSrc(src ? "" : await drawCertificate({ ...c, name }).catch(() => ""));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(linkOf(c.id));
      setText("Link copied.");
    } catch {
      setText(linkOf(c.id));
    }
  };
  return (
    <article className="ad-card ad-cert">
      <header>
        <div>
          <h2>{c.name}</h2>
          <p>{c.title}{c.college && `, ${c.college}`}</p>
        </div>
        <em data-is={c.status}>{STATUS[c.status]}</em>
      </header>
      {c.kind !== "workshop" ? (
        <p>
          Test score {c.score} of {chapterCount(c.kind)}. {c.chapters === null || c.chapters === undefined ? "This student did not agree to save activity." : `${c.kind === "python" ? `${c.chapters} of ${chapterCount("python")} chapters done, ` : ""}${howLong(c.seconds ?? 0)} on the website.`} Asked {when(c.asked, now)}.{" "}
          {c.uid && <button className="ad-link" onClick={() => go(`students/${c.uid}`)}>See {c.email || "the student"}</button>}
        </p>
      ) : <p>Number {c.id}. Made {when(c.asked, now)}.</p>}
      {c.note && <p>Your note: {c.note}</p>}
      {c.status === "waiting" && <label>Name on the certificate<input type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt={`Certificate of ${name}`} />}
      <div className="ad-acts">
        {c.status !== "approved" && <button className="ad-btn full" disabled={busy || name.trim().length < 2} onClick={() => decide("approved")}>Approve</button>}
        <button className="ad-btn line" onClick={look}>{src ? "Hide" : "See it"}</button>
        {c.status === "approved" && <button className="ad-btn line" onClick={() => void download(c)}>Download</button>}
        {c.status === "approved" && <button className="ad-btn line" onClick={copy}>Copy link</button>}
        {c.status === "waiting" && <button className="ad-btn plain" disabled={busy} onClick={() => { const note = prompt("Write a short reason. The student will see it.", "Please write your full name."); if (note !== null) void decide("rejected", note); }}>Not now</button>}
        {c.status === "approved" && <button className="ad-btn plain" disabled={busy} onClick={() => { if (confirm("Cancel this certificate? Anyone who checks it will see that it was cancelled.")) void decide("cancelled"); }}>Cancel it</button>}
      </div>
      <p role="status" className="ad-help">{text}</p>
    </article>
  );
}

function Make({ user, workshops, colleges, onDone }: { user: User; workshops: string[]; colleges: string[]; onDone: (list: Cert[]) => void }) {
  const [title, setTitle] = useState(workshops[0] ? `${workshops[0]} Workshop` : "");
  const [college, setCollege] = useState("");
  const [date, setDate] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  const [names, setNames] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [made, setMade] = useState<Cert[]>([]);
  const list = [...new Set(names.split("\n").map((x) => x.trim()).filter((x) => x.length > 1))];
  if (made.length)
    return (
      <section className="ad-card ad-make">
        <h2>{made.length} {made.length === 1 ? "certificate is" : "certificates are"} ready</h2>
        <p>Each student can open their own link to see and download the certificate. You can also download them all here.</p>
        <div className="ad-acts">
          <button className="ad-btn full" disabled={Boolean(busy)} onClick={async () => { for (const [i, c] of made.entries()) { setBusy(`${i + 1} of ${made.length}`); await download(c); await new Promise((r) => setTimeout(r, 350)); } setBusy(""); }}>{busy ? `Downloading ${busy}` : "Download all"}</button>
          <button className="ad-btn line" onClick={() => navigator.clipboard.writeText(made.map((c) => `${c.name}: ${linkOf(c.id)}`).join("\n")).catch(() => {})}>Copy names and links</button>
          <button className="ad-btn plain" onClick={() => { setMade([]); setNames(""); }}>Make more</button>
        </div>
      </section>
    );
  return (
    <form
      className="ad-card ad-make"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy("saving");
        setError("");
        try {
          const done = await call<{ certificates: Cert[] }>(user, "certificates", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ do: "issue", names: list, title, college, date }) });
          setMade(done.certificates);
          onDone(done.certificates);
        } catch (err) {
          setError((err as Error).message);
        }
        setBusy("");
      }}
    >
      <h2>Certificates for a workshop</h2>
      <label>Workshop<input type="text" list="ad-w" required maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <datalist id="ad-w">{workshops.map((w) => <option key={w} value={`${w} Workshop`} />)}</datalist>
      <label>College<input type="text" list="ad-c" maxLength={120} value={college} onChange={(e) => setCollege(e.target.value)} /></label>
      <datalist id="ad-c">{colleges.map((c) => <option key={c} value={c} />)}</datalist>
      <label>Date<input type="date" required value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label>Student names, one on each line<textarea rows={8} required value={names} onChange={(e) => setNames(e.target.value)} placeholder={"You can copy a list of names from Excel"} /></label>
      {error && <p role="alert" className="ad-error">{error}</p>}
      <button className="ad-btn full" disabled={Boolean(busy) || !list.length || list.length > 400}>{busy ? "Making…" : list.length ? `Make ${list.length} ${list.length === 1 ? "certificate" : "certificates"}` : "Make certificates"}</button>
      {list.length > 400 && <p className="ad-error">Make 400 or fewer at one time.</p>}
    </form>
  );
}
