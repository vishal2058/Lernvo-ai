"use client";

import { useState } from "react";
import type { User } from "firebase/auth";
import { drawCertificate } from "@/components/learn/certificate";
import { chapterCount, type CourseId } from "@/lib/lesson-courses";
import { Head, howLong, Loaded, Tabs, whenIn } from "./parts";
import { post, type All, type Store } from "./store";
import { useUi } from "./ui";

type Status = "waiting" | "approved" | "rejected" | "cancelled";
export type Cert = { id: string; kind: CourseId | "workshop"; name: string; title: string; college: string; date: string; score: number; status: Status; note: string; uid: string; email: string; asked: number; decided: number; chapters?: number | null; seconds?: number | null };
export const STATUS: Record<Status, string> = { waiting: "Waiting", approved: "Approved", rejected: "Not approved", cancelled: "Cancelled" };
type Go = (hash: string) => void;

const linkOf = (id: string) => `https://www.lernvoai.com/verify?id=${id}`;
async function download(c: Cert) {
  Object.assign(document.createElement("a"), { href: await drawCertificate(c), download: `${c.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")}-${c.id}.png` }).click();
}

const putIn = (list: Cert[]) => (d: All): All => ({ ...d, certificates: [...list.filter((c) => !d.certificates.some((x) => x.id === c.id)), ...d.certificates.map((x) => ({ ...x, ...list.find((c) => c.id === x.id) }))] });

export function Certificates({ user, go, from, making, workshops, colleges }: { user: User; go: Go; from: Store; making: boolean; workshops: string[]; colleges: string[] }) {
  const [show, setShow] = useState<Status | "all">("waiting");
  const [find, setFind] = useState("");
  const [most, setMost] = useState(40);
  return (
    <>
      <Head title="Certificates" text="Check and approve certificates, or make them for a workshop.">
        <a className={`ad-btn ${making ? "line" : "full"}`} href={making ? "#certificates" : "#certificates/make"}>{making ? "Close" : "Make workshop certificates"}</a>
      </Head>
      {making && <Make user={user} from={from} workshops={workshops} colleges={colleges} />}
      <Loaded from={from}>
        {({ certificates }) => {
          const q = find.trim().toLowerCase();
          const rows = certificates.filter((c) => (q ? `${c.name} ${c.id} ${c.college} ${c.email}`.toLowerCase().includes(q) : show === "all" || c.status === show));
          return (
            <>
              {certificates.length > 6 && <input className="ad-find" type="search" placeholder="Search by name, number or college" aria-label="Search" value={find} onChange={(e) => setFind(e.target.value)} />}
              {!q && <Tabs label="Which certificates" now={show} onPick={setShow} list={[...(Object.keys(STATUS) as Status[]).map((k) => [k, STATUS[k], certificates.filter((c) => c.status === k).length] as const), ["all", "All", certificates.length]]} />}
              {!rows.length && <div className="ad-none">{show === "waiting" && !q ? "Nothing is waiting. New certificates appear here when a student passes the final test." : "No certificates here."}</div>}
              <div className="ad-stack">{rows.slice(0, most).map((c) => <One key={c.id} c={c} user={user} now={from.at} go={go} from={from} />)}</div>
              {rows.length > most && <button className="ad-btn line wide" onClick={() => setMost(most + 100)}>Show more ({rows.length - most} left)</button>}
            </>
          );
        }}
      </Loaded>
    </>
  );
}

function One({ c, user, now, go, from }: { c: Cert; user: User; now: number; go: Go; from: Store }) {
  const [name, setName] = useState(c.name);
  const [src, setSrc] = useState("");
  const { ask, tell } = useUi();
  const decide = async (status: Status, note = "") => {
    try {
      tell(status === "approved" ? `Approved. ${name} can download it now.` : status === "cancelled" ? "Certificate cancelled" : "Sent back to the student");
      await from.change(putIn([{ ...c, status, name, note }]), putIn([c]), () => post(user, "certificates", { do: "decide", id: c.id, status, name, note }));
    } catch (e) {
      tell(`Not saved. ${(e as Error).message}`, true);
    }
  };
  const refuse = async () => {
    const note = await ask({ title: `Send this back to ${c.name}?`, yes: "Send back", points: ["The student does not get the certificate now.", "They see your reason and can ask again.", "You can still approve it later."], write: { label: "Your reason", value: "Please write your full name." } });
    if (note !== null) void decide("rejected", note);
  };
  const cancel = async () => {
    if ((await ask({ title: `Cancel the certificate of ${c.name}?`, danger: true, yes: "Cancel certificate", points: ["Anyone who checks its number sees that it was cancelled.", "The student cannot use it any more.", "You can approve it again later."] })) !== null) void decide("cancelled");
  };
  const look = async () => {
    if (src) return setSrc("");
    try {
      setSrc(await drawCertificate({ ...c, name }));
    } catch {
      tell("The picture could not be made. Try again.", true);
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(linkOf(c.id));
      tell("Link copied");
    } catch {
      tell(`Copy this link: ${linkOf(c.id)}`, true);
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
          Test score {c.score} of {chapterCount(c.kind)}. {c.chapters === null || c.chapters === undefined ? "This student did not agree to save activity." : `${c.kind === "python" ? `${c.chapters} of ${chapterCount("python")} chapters done, ` : ""}${howLong(c.seconds ?? 0)} on the website.`} Asked {whenIn(c.asked, now)}.{" "}
          {c.uid && <button className="ad-link" onClick={() => go(`students/${c.uid}`)}>See {c.email || "the student"}</button>}
        </p>
      ) : <p>Number {c.id}. Made {whenIn(c.asked, now)}.</p>}
      {c.note && <p>Your note: {c.note}</p>}
      {c.status === "waiting" && <label>Name on the certificate<input type="text" maxLength={60} value={name} onChange={(e) => setName(e.target.value)} /></label>}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt={`Certificate of ${name}`} />}
      <div className="ad-acts">
        {c.status !== "approved" && <button className="ad-btn full" disabled={name.trim().length < 2} onClick={() => decide("approved")}>Approve</button>}
        <button className="ad-btn line" onClick={look}>{src ? "Hide" : "See it"}</button>
        {c.status === "approved" && <button className="ad-btn line" onClick={() => void download(c).catch(() => tell("The picture could not be made. Try again.", true))}>Download</button>}
        {c.status === "approved" && <button className="ad-btn line" onClick={copy}>Copy link</button>}
        {c.status === "waiting" && <button className="ad-btn plain" onClick={() => void refuse()}>Not now</button>}
        {c.status === "approved" && <button className="ad-btn plain" onClick={() => void cancel()}>Cancel it</button>}
      </div>
    </article>
  );
}

function Make({ user, from, workshops, colleges }: { user: User; from: Store; workshops: string[]; colleges: string[] }) {
  const { tell } = useUi();
  const [typed, setTitle] = useState<string | null>(null);
  // The workshops may still be on their way when this opens.
  const title = typed ?? (workshops[0] ? `${workshops[0]} Workshop` : "");
  const [college, setCollege] = useState("");
  const [date, setDate] = useState(() => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10));
  const [names, setNames] = useState("");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [made, setMade] = useState<Cert[]>([]);
  const list = [...new Set(names.split("\n").map((x) => x.trim()).filter((x) => x.length > 1))];
  const all = async () => {
    try {
      for (const [i, c] of made.entries()) {
        setBusy(`${i + 1} of ${made.length}`);
        await download(c);
        // Browsers stop many downloads that start at the same moment.
        await new Promise((r) => setTimeout(r, 350));
      }
    } catch {
      tell("The download stopped. Try again.", true);
    }
    setBusy("");
  };
  if (made.length)
    return (
      <section className="ad-card ad-make">
        <h2>{made.length} {made.length === 1 ? "certificate is" : "certificates are"} ready</h2>
        <p>Each student can open their own link to see and download the certificate. You can also download them all here.</p>
        <div className="ad-acts">
          <button className="ad-btn full" disabled={Boolean(busy)} onClick={all}>{busy ? `Downloading ${busy}` : "Download all"}</button>
          <button className="ad-btn line" onClick={() => navigator.clipboard.writeText(made.map((c) => `${c.name}: ${linkOf(c.id)}`).join("\n")).then(() => tell("Names and links copied"), () => tell("The browser did not allow copying.", true))}>Copy names and links</button>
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
          const done = await post<{ certificates: Cert[] }>(user, "certificates", { do: "issue", names: list, title, college, date });
          setMade(done.certificates);
          void from.change(putIn(done.certificates), (d) => d, async () => {});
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
