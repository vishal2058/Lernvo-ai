"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "firebase/auth";
import { useAuth } from "@/components/AuthProvider";
import { blank, checkPart, PARTS, partById, slugOf, type Part, type Problem } from "@/lib/content/schema";
import { ApiError, call, upload, type Content, type Item, type Upload } from "./api";
import { Form, Photos, Thumb } from "./Fields";
import { AIcon, useLoad, type AdminIcon } from "./parts";
import { Home, Visitors, type Overview } from "./Visits";
import { OneStudent, Requests, Students } from "./People";
import { Certificates } from "./Certificates";
import "./admin.css";

const DRAFT = "lernvo-admin-draft";
type Draft = { base: Record<string, string>; changes: Record<string, unknown>; images: Upload[] };
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/* The open screen lives in the address (/admin#students), so the Back button of a phone works. */
const go = (to: string) => {
  location.hash = to;
};
const listen = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};
const useHash = () => decodeURIComponent(useSyncExternalStore(listen, () => location.hash.slice(1), () => ""));

const SCREENS: { id: string; label: string; icon: AdminIcon }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "requests", label: "Requests", icon: "requests" },
  { id: "students", label: "Students", icon: "students" },
  { id: "certificates", label: "Certificates", icon: "certificates" },
  { id: "visitors", label: "Visitors", icon: "visitors" },
];

function Top({ children }: { children?: React.ReactNode }) {
  return (
    <header className="ad-top">
      <Link href="/" className="ad-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/front/logo-blue.webp" alt="" width={45} height={28} />
        Lernvo AI <span>Admin</span>
      </Link>
      {children}
    </header>
  );
}

function Notice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ad">
      <Top />
      <main className="ad-notice">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}

/** Shown in the website screens until the GitHub key is in Vercel. */
function Setup() {
  return (
    <section className="ad-card ad-setup">
      <h2>Connect your GitHub, one time</h2>
      <p>To change your website from here, the panel needs a key, so it can save your changes in your GitHub project. Never send this key to anyone or paste it in a chat.</p>
      <ol>
        <li>
          Open{" "}
          <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">
            GitHub, new fine-grained token
          </a>
          . Name it “Lernvo admin” and choose the longest time you are happy with.
        </li>
        <li>Under Repository access, choose “Only select repositories” and pick <b>Lernvo-ai</b>.</li>
        <li>Under Permissions, open Repository permissions and set <b>Contents</b> to <b>Read and write</b>. Press Generate token and copy it.</li>
        <li>In Vercel, open your Lernvo project, then Settings, then Environment Variables. Add the name <code>GITHUB_CONTENT_TOKEN</code> and paste the key as the value. Save.</li>
        <li>In Vercel, open Deployments, press the three dots on the newest one and choose Redeploy. Then reload this page.</li>
      </ol>
    </section>
  );
}

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/admin");
      return;
    }
    let on = true;
    call<Content>(user, "content").then(
      (c) => on && setContent(c),
      (e) => on && setError(e instanceof ApiError ? e : new ApiError("server", "Something went wrong. Reload the page."))
    );
    return () => {
      on = false;
    };
  }, [user, loading, router, round]);

  if (error?.code === "not-admin" || error?.code === "not-verified" || error?.code === "login")
    return (
      <Notice title={error.code === "not-admin" ? "This page is only for the admin" : "Please log in again"}>
        <p>{error.message}</p>
        <button
          className="ad-btn full"
          onClick={async () => {
            await logout();
            router.replace("/login?next=/admin");
          }}
        >
          Log in with the admin account
        </button>
      </Notice>
    );
  if (!user || (!content && !error)) return <div className="ad ad-wait" role="status">Opening your panel…</div>;
  return <Shell user={user} content={content} error={error} again={() => { setError(null); setRound(round + 1); }} onLogout={logout} />;
}

type Site = { changed: string[]; workshops: string[]; colleges: string[] };

/** The frame around every screen: the side menu on a computer, the bottom menu on a phone. */
function Shell({ user, content, error, again, onLogout }: { user: User; content: Content | null; error: ApiError | null; again: () => void; onLogout: () => Promise<void> }) {
  const [screen, ...more] = (useHash() || "home").split("/");
  const overview = useLoad<Overview>(user, "overview");
  const [site, setSite] = useState<Site>({ changed: [], workshops: [], colleges: [] });
  const main = useRef<HTMLElement>(null);
  const inSite = screen === "website";
  const part = inSite ? (more[0] ?? "") : "";
  const place = [screen, ...more].join("/");

  // Numbers in the menu are loaded again after each move between screens.
  const { load } = overview;
  const before = useRef(place);
  useEffect(() => {
    if (before.current === place) return;
    before.current = place;
    scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
    if (!inSite) void load();
  }, [place, inSite, load]);

  const count = (id: string) => (id === "requests" ? overview.data?.requests : id === "certificates" ? overview.data?.waiting : 0) || 0;
  const name = (user.displayName || "Vishal").split(" ")[0];
  return (
    <div className="ad">
      <Top>
        <div className="ad-top-links">
          <a href="/" target="_blank" rel="noopener">See website</a>
          <button onClick={async () => { await onLogout(); location.assign("/"); }}>Log out</button>
        </div>
      </Top>
      <div className="ad-body">
        <nav className="ad-nav" aria-label="Admin">
          {SCREENS.map((x) => (
            <a key={x.id} href={`#${x.id}`} aria-current={x.id === screen ? "page" : undefined}>
              <AIcon name={x.icon} />
              {x.label}
              {count(x.id) > 0 && <strong>{count(x.id)}</strong>}
            </a>
          ))}
          <h2>Your website</h2>
          {PARTS.map((x) => (
            <a key={x.id} className="sub" href={`#website/${x.id}`} aria-current={x.id === part ? "page" : undefined}>
              {x.label}
              {site.changed.includes(x.id) && <i title="Not published yet" />}
            </a>
          ))}
        </nav>
        <main ref={main} tabIndex={-1} className="ad-main">
          {screen === "requests" ? <Requests user={user} onChange={load} />
            : screen === "students" ? (more[0] ? <OneStudent key={more[0]} user={user} id={more[0]} go={go} /> : <Students user={user} go={go} />)
            : screen === "certificates" ? <Certificates user={user} onChange={load} go={go} workshops={site.workshops} colleges={site.colleges} />
            : screen === "visitors" ? <Visitors from={overview} go={go} />
            : !inSite ? <Home from={overview} name={name} go={go} /> : null}
          {inSite && !part && (
            <>
              <div className="ad-title"><h1>Your website</h1><p>Choose what you want to change.</p></div>
              <ul className="ad-hub">
                {PARTS.map((x) => (
                  <li key={x.id}><a href={`#website/${x.id}`}><b>{x.label}</b><small>{x.about}</small>{site.changed.includes(x.id) && <i title="Not published yet" />}</a></li>
                ))}
              </ul>
            </>
          )}
          {content ? <Website user={user} content={content} part={part} entryId={more[1] ?? null} onState={setSite} />
            : inSite && part && (error?.code === "setup" ? <Setup /> : (
              <div className="ad-none">
                <p>{error?.message}</p>
                <button className="ad-btn line" onClick={again}>Try again</button>
              </div>
            ))}
        </main>
      </div>
      <nav className="ad-tabbar" aria-label="Admin menu">
        {[...SCREENS.slice(0, 4), { id: "website", label: "Website", icon: "website" as const }].map((x) => (
          <a key={x.id} href={`#${x.id}`} aria-current={x.id === screen || (x.id === "home" && screen === "visitors") ? "page" : undefined}>
            <AIcon name={x.icon} />
            {x.label}
            {count(x.id) > 0 && <strong>{count(x.id)}</strong>}
            {x.id === "website" && site.changed.length > 0 && <i title="Not published yet" />}
          </a>
        ))}
      </nav>
    </div>
  );
}

type Live = { state: "building" | "live" | "slow"; commit: string };

/** Editing the website. It stays open behind the other screens, so changes that are not published are never lost. */
function Website({ user, content, part, entryId, onState }: { user: User; content: Content; part: string; entryId: string | null; onState: (s: Site) => void }) {
  // Changes that were not published before the page was closed come back, unless the website changed since then.
  const [start] = useState(() => {
    let draft: Draft | null = null;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
    } catch {}
    const keep = Object.entries(draft?.changes ?? {}).filter(([id]) => partById(id) && draft!.base[id] === content.base[id]);
    return { data: { ...content.data, ...Object.fromEntries(keep) }, images: draft?.images ?? [], back: keep.length > 0, lost: Object.keys(draft?.changes ?? {}).length > keep.length };
  });
  const [saved, setSaved] = useState(content.data);
  const [base, setBase] = useState(content.base);
  const [data, setData] = useState<Record<string, unknown>>(start.data);
  const [images, setImages] = useState<Upload[]>(start.images);
  const [views, setViews] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<(Problem & { part: string })[]>([]);
  const [message, setMessage] = useState(start.lost ? "Some older unpublished changes could not be brought back, because the website was changed since then." : start.back ? "Your unpublished changes are still here." : "");
  const [live, setLive] = useState<Live | null>(null);

  const changed = useMemo(() => PARTS.filter((p) => !same(data[p.id], saved[p.id])).map((p) => p.id), [data, saved]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (!changed.length) localStorage.removeItem(DRAFT);
        else localStorage.setItem(DRAFT, JSON.stringify({ base, images, changes: Object.fromEntries(changed.map((id) => [id, data[id]])) } satisfies Draft));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [changed, data, base, images]);

  useEffect(() => {
    if (!changed.length) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [changed.length]);

  // After a publish, watch until the website that visitors see was built from it.
  const waiting = live?.state === "building" ? live.commit : "";
  useEffect(() => {
    if (!waiting) return;
    const from = Date.now();
    const t = setInterval(async () => {
      const now = await fetch("/api/version", { cache: "no-store" }).then((r) => r.json(), () => null);
      if (now?.commit === waiting) setLive({ state: "live", commit: waiting });
      else if (Date.now() - from > 8 * 60000) setLive({ state: "slow", commit: waiting });
    }, 6000);
    return () => clearInterval(t);
  }, [waiting]);

  const photos = useMemo(
    () => ({
      send: async (file: File) => {
        const done = await upload(user, file);
        if (done.sha) setImages((x) => [...x, { path: done.path, sha: done.sha }]);
        setViews((x) => ({ ...x, [done.path]: done.view }));
        return done.path;
      },
      view: (path: string) => views[path] ?? path,
    }),
    [user, views]
  );

  const show = useCallback((id: string, i: number | null = null) => go(i === null ? `website/${id}` : `website/${id}/${i}`), []);
  const entry = entryId === null || !/^\d+$/.test(entryId) ? null : Number(entryId);
  useEffect(() => {
    const names = (id: string) => ((data[id] as Item[]) ?? []).map((x) => String(x.name ?? "")).filter(Boolean);
    onState({ changed, workshops: names("workshops"), colleges: names("colleges") });
  }, [changed, data, onState]);

  const set = (id: string, value: unknown) => {
    setData((d) => ({ ...d, [id]: value }));
    setBad([]);
    setMessage("");
  };

  const publish = async () => {
    const problems = changed.flatMap((id) => checkPart(partById(id)!, data[id]).bad.map((b) => ({ ...b, part: id })));
    setBad(problems);
    if (problems.length) return setMessage("");
    setBusy(true);
    setMessage("");
    try {
      const done = await call<{ commit: string; base: Record<string, string>; data: Record<string, unknown> }>(user, "publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ base, images, changes: Object.fromEntries(changed.map((id) => [id, data[id]])) }),
      });
      setSaved((s) => ({ ...s, ...done.data }));
      setData((d) => ({ ...d, ...done.data }));
      setBase((b) => ({ ...b, ...done.base }));
      setImages([]);
      setLive({ state: "building", commit: done.commit });
    } catch (e) {
      setMessage((e as Error).message);
    }
    setBusy(false);
  };

  const p = partById(part);
  return (
    <Photos.Provider value={photos}>
      {p && (p.one ? (
        <List key={part} p={p} list={data[part] as Item[]} entry={entry} onEntry={(i) => show(part, i)} onChange={(v) => set(part, v)} />
      ) : (
        <>
          <a className="ad-back only-phone" href="#website">← Your website</a>
          <Title p={p} />
          <Form fields={p.fields} value={data[part] as Item} onChange={(v) => set(part, v)} />
        </>
      ))}

        <div className={`ad-bar ${changed.length || live || message || bad.length ? "on" : ""}`}>
          {bad.length > 0 && (
            <ul className="ad-bad" role="alert">
              {bad.slice(0, 6).map((b, i) => (
                <li key={i}>
                  <button onClick={() => { const list = data[b.part]; const at = Array.isArray(list) ? list.findIndex((x: Item) => b.at.startsWith(String(x[partById(b.part)!.name!] || "\0"))) : -1; show(b.part, at < 0 ? null : at); }}>
                    <b>{b.at}</b> {b.text}
                  </button>
                </li>
              ))}
              {bad.length > 6 && <li>and {bad.length - 6} more</li>}
            </ul>
          )}
          <div className="ad-bar-in">
            <p role="status">
              {busy ? "Saving to GitHub…"
                : message ? message
                : changed.length ? `Not published yet: ${changed.map((id) => partById(id)!.label).join(", ")}`
                : live?.state === "building" ? "Saved. Your website is updating, usually in 1 to 2 minutes."
                : live?.state === "live" ? "Your changes are live."
                : live?.state === "slow" ? "Saved, but the website is taking long. Check Deployments in Vercel." : ""}
            </p>
            {changed.length > 0 && (
              <>
                <button className="ad-btn plain" disabled={busy} onClick={() => { if (confirm("Throw away everything that is not published yet?")) { setData(saved); if (entry !== null) show(part); setBad([]); setMessage(""); } }}>
                  Discard
                </button>
                <button className="ad-btn full" disabled={busy} onClick={publish}>
                  Publish
                </button>
              </>
            )}
            {!changed.length && live?.state === "live" && (
              <a className="ad-btn full" href={p?.page ?? "/"} target="_blank" rel="noopener">See it</a>
            )}
          </div>
        </div>
    </Photos.Provider>
  );
}

function Title({ p }: { p: Part }) {
  return (
    <div className="ad-title">
      <h1>{p.label}</h1>
      <p>{p.about}</p>
    </div>
  );
}

function List({ p, list, entry, onEntry, onChange }: { p: Part; list: Item[]; entry: number | null; onEntry: (i: number | null) => void; onChange: (v: Item[]) => void }) {
  const [find, setFind] = useState("");
  const item = entry === null ? undefined : list[entry];

  if (item && entry !== null) {
    const fixed = p.fixed?.includes(item.id ?? "");
    const change = (v: Item) => {
      const next = { ...v };
      if (next._new) {
        // The page address follows the name until the first publish. After that it stays, so links and Google keep working.
        const wanted = slugOf(String(next[p.name!] ?? "")) || next.id!.replace(/^.*?(new-\w+)$/, "$1");
        const taken = new Set(list.filter((_, i) => i !== entry).map((x) => x.id));
        let id = wanted;
        for (let n = 2; taken.has(id); n++) id = `${wanted}-${n}`;
        next.id = id;
      }
      onChange(list.map((x, i) => (i === entry ? next : x)));
    };
    const at = p.id === "posts" || p.id === "colleges" || p.id === "courses" ? `${p.page}/${item.id}` : "";
    return (
      <>
        <button className="ad-back" onClick={() => onEntry(null)}>← {p.label}</button>
        <div className="ad-title">
          <h1>{String(item[p.name!] ?? "") || `New ${p.one}`}</h1>
          {at && !item._new && <p>lernvoai.com{at}</p>}
          {fixed && <p>This course has its own lesson pages, so only the details below can be changed here.</p>}
        </div>
        <Form fields={fixed ? p.fields.filter((f) => f.k !== "modules" && f.k !== "status") : p.fields} value={item} onChange={(v) => change(v as Item)} />
        {!fixed && (
          <button
            className="ad-btn danger"
            onClick={() => {
              if (!confirm(`Delete this ${p.one}? It leaves the website when you publish.`)) return;
              onChange(list.filter((_, i) => i !== entry));
              onEntry(null);
            }}
          >
            Delete this {p.one}
          </button>
        )}
      </>
    );
  }

  const add = () => {
    const today = new Date();
    const fresh: Item = { id: `new-${Date.now().toString(36)}`, _new: true, ...blank(p.fields) };
    if (p.id === "posts") Object.assign(fresh, { show: true, date: new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10) });
    // New posts and photos go first, the rest go last.
    const first = p.id === "posts" || p.id === "photos";
    onChange(first ? [fresh, ...list] : [...list, fresh]);
    onEntry(first ? 0 : list.length);
  };
  const move = (i: number, to: number) => {
    const next = [...list];
    next.splice(to, 0, next.splice(i, 1)[0]);
    onChange(next);
  };
  const q = find.trim().toLowerCase();
  const rows = list.map((x, i) => ({ x, i })).filter(({ x }) => !q || `${x[p.name!]} ${x.group ?? ""} ${x.college ?? ""}`.toLowerCase().includes(q));
  return (
    <>
      <a className="ad-back only-phone" href="#website">← Your website</a>
      <div className="ad-list-top">
        <Title p={p} />
        <button className="ad-btn full" onClick={add}>Add {p.one}</button>
      </div>
      {list.length > 8 && <input className="ad-find" type="search" placeholder={`Search ${list.length} ${p.label.toLowerCase()}`} aria-label="Search" value={find} onChange={(e) => setFind(e.target.value)} />}
      {!list.length && <div className="ad-none">Nothing here yet, so this part is hidden on your website. Press “Add {p.one}” to start.</div>}
      <ul className="ad-list">
        {rows.map(({ x, i }) => {
          const photo = String(x[p.image!] || x.photo || "");
          const more = [x.group, x.place, x.topic, x.college, x.venue, x.date, x.post].filter(Boolean)[0];
          return (
            <li key={x.id}>
              <button className="ad-row" onClick={() => onEntry(i)}>
                <span className="ad-mark">{photo ? <Thumb src={photo} /> : x.icon && p.id === "courses" ? <Thumb src={`/courses/${x.icon}.svg`} className="fit" /> : String(x[p.name!] || "?").slice(0, 1).toUpperCase()}</span>
                <span className="ad-row-name">
                  <b>{String(x[p.name!] ?? "") || `New ${p.one}`}</b>
                  {more ? <small>{String(more)}</small> : null}
                </span>
                {p.id === "posts" && !x.show && <em>Draft</em>}
                {p.id === "courses" && x.status === "open" && <em className="ok">Open</em>}
              </button>
              {!q && (
                <span className="ad-moves">
                  <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}>↑</button>
                  <button aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, i + 1)}>↓</button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
