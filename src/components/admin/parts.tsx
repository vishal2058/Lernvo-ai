"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { ApiError, call } from "./api";

export type Row = Record<string, unknown> & { id: string };

const ICONS = {
  home: "M4 11 12 4l8 7M6 9.5V20h12V9.5M10 20v-5.5h4V20",
  requests: "M4.5 5.5h15A1.5 1.5 0 0 1 21 7v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17V7a1.5 1.5 0 0 1 1.5-1.5ZM3.5 7l8.5 6 8.5-6",
  students: "M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c.4-3.6 3-5.8 6.5-5.8s6.1 2.2 6.5 5.8M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .7 3.2 2.5 3.5 5.2",
  certificates: "M12 14.5a5.3 5.3 0 1 0 0-10.6 5.3 5.3 0 0 0 0 10.6ZM8.6 13.4 7.2 21l4.8-2.6 4.8 2.6-1.4-7.6M10 9.2l1.4 1.4L14.1 8",
  visitors: "M4 20V11M9.3 20V5M14.7 20v-7M20 20V8",
  website: "M4.5 4.5h15A1.5 1.5 0 0 1 21 6v12a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18V6a1.5 1.5 0 0 1 1.5-1.5ZM3 9.2h18M6.2 6.9h.1M8.7 6.9h.1",
  control: "M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7ZM16 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  site: "M4 5h16v14H4zM4 13l4.5-4 4 4 2.5-2 5 4.5M15.5 9h.1",
  workshops: "M4 6.5h16v13H4zM4 10.5h16M8.5 4v4M15.5 4v4M9 15l2 2 4-4",
  colleges: "M3 9.5 12 5l9 4.5-9 4.5zM7 11.8V17c2.8 2 7.2 2 10 0v-5.2M21 9.5V15",
  companies: "M5 20V5h9v15M14 10h5v10M3 20h18M8 9h3M8 12.5h3M8 16h3",
  testimonials: "M4 5h16v11h-8l-4.5 3.5V16H4zM8 9h8M8 12h5",
  photos: "M4 7.5h3.5L9 5h6l1.5 2.5H20V19H4zM12 16.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z",
  courses: "M12 7c-2-1.6-5-2-8-1.7v12.4c3-.3 6 .1 8 1.7 2-1.6 5-2 8-1.7V5.3C17 5 14 5.4 12 7ZM12 7v12.4",
  posts: "M6 4h8.5L19 8.5V20H6zM14 4v5h5M9 13h7M9 16.5h5",
  team: "M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM5 20c.5-3.7 3.3-5.8 7-5.8s6.5 2.1 7 5.8",
  find: "M10.8 17.6a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6ZM15.8 15.8 20.5 20.5",
  refresh: "M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4.5V9H15",
  sun: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4",
  moon: "M19.5 14.3A8 8 0 0 1 9.7 4.5a8 8 0 1 0 9.8 9.8Z",
  out: "M10 4H5v16h5M14.5 8l4 4-4 4M18.5 12H9.5",
  open: "M13.5 5H19v5.5M19 5l-8 8M10 6H5v13h13v-5",
  more: "M5 7h14M5 12h14M5 17h14",
  warn: "M12 4.5 21 19.5H3zM12 10v4.5M12 17.2v.1",
  info: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17ZM12 11v5M12 8v.1",
  check: "m5 12.5 4.5 4.5L19 7.5",
  close: "m6.5 6.5 11 11M17.5 6.5l-11 11",
  plus: "M12 5v14M5 12h14",
  phone: "M6 4h3.5l1.5 4-2 1.5a11 11 0 0 0 5.5 5.5l1.5-2 4 1.5V18a2 2 0 0 1-2 2A14 14 0 0 1 4 6a2 2 0 0 1 2-2Z",
  up: "m6 14.5 6-6 6 6",
  down: "m6 9.5 6 6 6-6",
  back: "m14.5 6-6 6 6 6",
  next: "m9.5 6 6 6-6 6",
} as const;
export type AdminIcon = keyof typeof ICONS;
export const AIcon = ({ name }: { name: AdminIcon }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" className="ad-i" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={ICONS[name]} />
  </svg>
);

export const n = (v: unknown) => Number(v ?? 0);
export const s = (v: unknown) => (typeof v === "string" ? v : "");

export function howLong(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)} sec`;
  const m = Math.round(seconds / 60);
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}
export function when(t: number, now: number) {
  if (!t) return "Never";
  const m = Math.floor((now - t) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  const d = new Date(t);
  const day = (x: number) => new Date(x).toDateString();
  const time = d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
  if (day(t) === day(now)) return `Today, ${time}`;
  if (day(t) === day(now - 86400000)) return `Yesterday, ${time}`;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: d.getFullYear() === new Date(now).getFullYear() ? undefined : "numeric" });
}

/** The same inside a sentence: “today, 4 pm”. */
export const whenIn = (t: number, now: number) => when(t, now).replace(/^(Just|Today|Yesterday|Never)/, (w) => w.toLowerCase());

const NAMES: Record<string, string> = {
  "/": "Front page", "/workshops": "Explore Workshops", "/courses": "All courses", "/courses/python": "Python course", "/hi/courses/python": "Python course, Hindi", "/dashboard": "Student dashboard", "/login": "Login",
  "/courses/python/certificate": "Final test", "/hi/courses/python/certificate": "Final test, Hindi", "/courses/ai-fundamentals": "AI Fundamentals", "/hi/courses/ai-fundamentals": "AI Fundamentals, Hindi", "/courses/ai-fundamentals/certificate": "AI final test", "/hi/courses/ai-fundamentals/certificate": "AI final test, Hindi", "/courses/prompt-engineering": "Prompt Engineering", "/hi/courses/prompt-engineering": "Prompt Engineering, Hindi", "/courses/prompt-engineering/certificate": "Prompt final test", "/hi/courses/prompt-engineering/certificate": "Prompt final test, Hindi", "/play": "Games", "/play/hackers": "Python game", "/play/sniper": "Sniper game", "/blog": "Blog", "/colleges": "Colleges", "/verify": "Check a certificate", "/privacy": "Privacy", "/other": "Another page",
};
/** A page address in plain words. */
export function pageName(path: string) {
  if (NAMES[path]) return NAMES[path];
  const last = path.split("/").pop()!.replace(/-/g, " ");
  const nice = last.charAt(0).toUpperCase() + last.slice(1);
  return path.includes("/courses/python/") ? `Python: ${nice}` : path.includes("/courses/ai-fundamentals/") ? `AI Fundamentals: ${nice}` : path.includes("/courses/prompt-engineering/") ? `Prompt Engineering: ${nice}` : path.startsWith("/blog/") ? `Blog: ${nice}` : nice;
}

/** Loads one private answer and can load it again. */
export function useLoad<T>(user: User, path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [at, setAt] = useState(0);
  const load = useCallback(
    () =>
      call<T>(user, path).then(
        (d) => { setData(d); setError(null); setAt(Date.now()); },
        (e) => setError(e instanceof ApiError ? e : new ApiError("server", "Something went wrong. Try again."))
      ),
    [user, path]
  );
  useEffect(() => {
    void load();
  }, [load]);
  return { data, setData, error, load, at };
}

/** Shows the list when it is there, and says clearly what to do when it is not. */
export function Loaded<T>({ from, children }: { from: { data: T | null; error: ApiError | null; load: () => unknown }; children: (d: T) => ReactNode }) {
  if (from.data) return <>{children(from.data)}</>;
  if (from.error?.code === "storage" || from.error?.code === "database") return <StorageSetup step={from.error.code} again={() => void from.load()} />;
  if (from.error)
    return (
      <div className="ad-none">
        <p>{from.error.message}</p>
        <button className="ad-btn line" onClick={() => void from.load()}>Try again</button>
      </div>
    );
  return <div className="ad-load" role="status" aria-label="Loading"><i /><i /><i /></div>;
}

function StorageSetup({ step, again }: { step: string; again: () => void }) {
  return (
    <section className="ad-card ad-setup">
      <h2>Connect your Google Drive, one time</h2>
      {step === "storage" ? (
        <>
          <p>Photos, requests, certificates and students are kept in your own Google Drive. The website is ready. Only your Google script is not open to it yet, or it is an older version.</p>
          <ol>
            <li>
              Open <a href="https://script.google.com" target="_blank" rel="noopener">your script</a>, delete the old code, paste <a href="https://github.com/vishal2058/Lernvo-ai/blob/main/google-drive/Code.gs" target="_blank" rel="noopener">the new code</a> and save.
            </li>
            <li>Choose <b>setup</b>, press Run and allow access.</li>
            <li>Press Deploy, Manage deployments, then the pencil. Choose <b>New version</b>, Execute as <b>Me</b>, Who has access <b>Anyone</b>. Press Deploy.</li>
          </ol>
        </>
      ) : (
        <ol>
          <li>
            Open <a href="https://console.firebase.google.com/project/lernvo-ai-9c429/firestore" target="_blank" rel="noopener">Firestore in your Firebase project</a> and press Create database. Choose Standard edition, location <b>asia-south1 (Mumbai)</b>, and <b>production mode</b>.
          </li>
        </ol>
      )}
      <button className="ad-btn full" onClick={again}>I have done this, check again</button>
    </section>
  );
}

export function Head({ title, text, children }: { title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="ad-head">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {children && <div className="ad-head-acts">{children}</div>}
    </div>
  );
}

export function Tabs<K extends string>({ now, list, onPick, label }: { now: K; list: readonly (readonly [K, string, number?])[]; onPick: (k: K) => void; label: string }) {
  return (
    <div className="ad-tabs" role="group" aria-label={label}>
      {list.map(([k, text, count]) => (
        <button key={k} aria-pressed={k === now} onClick={() => onPick(k)}>
          {text}
          {count ? <small>{count}</small> : null}
        </button>
      ))}
    </div>
  );
}

export const Initial = ({ name, photo }: { name: string; photo?: string }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <span className="ad-mark round">{photo ? <img src={photo} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : (name || "?").slice(0, 1).toUpperCase()}</span>
);

/** Names with a bar and a number, longest first. */
export function Bars({ rows, unit = (v) => String(v), empty }: { rows: [string, number][]; unit?: (v: number) => string; empty: string }) {
  const top = Math.max(1, ...rows.map((r) => r[1]));
  if (!rows.length) return <p className="ad-help">{empty}</p>;
  return (
    <ul className="ad-bars">
      {rows.map(([name, v]) => (
        <li key={name}>
          <span>{name}</span>
          <b>{unit(v)}</b>
          <i style={{ width: `${(v / top) * 100}%` }} />
        </li>
      ))}
    </ul>
  );
}

/** Today in India, as YYYY-MM-DD. */
export const indiaDay = (t: number) => new Date(t + 5.5 * 3600000).toISOString().slice(0, 10);

/** Saves a list as a file that opens in Excel. A leading ' keeps typed text from running as a formula. */
export function saveList(file: string, rows: (string | number)[][]) {
  const cell = (v: string | number) => `"${String(typeof v === "string" && /^[=+\-@\t]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
  const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
  const a = Object.assign(document.createElement("a"), { href: url, download: file });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
