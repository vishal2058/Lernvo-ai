"use client";

import { memo, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import type { User } from "firebase/auth";
import { useAuth } from "@/components/AuthProvider";
import { blank, checkPart, PARTS, partById, slugOf, type Part, type Problem } from "@/lib/content/schema";
import { RULES } from "@/lib/admin/rules";
import { ApiError, call, upload, type Content, type Item } from "./api";
import { Form, Pages, Photos, Thumb } from "./Fields";
import { AIcon, type AdminIcon } from "./parts";
import { Home, Visitors } from "./Visits";
import { OneStudent, Requests, Students } from "./People";
import { Certificates } from "./Certificates";
import { Find } from "./Find";
import { forget, post, useAll } from "./store";
import { UiProvider, useUi } from "./ui";
import "./admin.css";

const DRAFT = "lernvo-admin-draft";
type Draft = { base: Record<string, string>; changes: Record<string, unknown> };
const same = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b);

/* The open screen lives in the address (/admin#students), so the Back button of a phone works. */
const go = (to: string) => {
  location.hash = to;
};
const listen = (f: () => void) => {
  addEventListener("hashchange", f);
  return () => removeEventListener("hashchange", f);
};
const useHash = () => useSyncExternalStore(listen, () => location.hash.slice(1), () => "");

const SCREENS: { id: string; label: string; icon: AdminIcon }[] = [
  { id: "home", label: "Home", icon: "home" },
  { id: "requests", label: "Requests", icon: "requests" },
  { id: "students", label: "Students", icon: "students" },
  { id: "certificates", label: "Certificates", icon: "certificates" },
  { id: "visitors", label: "Visitors", icon: "visitors" },
];
const TABS = [...SCREENS.slice(0, 4), { id: "website", label: "Website", icon: "website" as const }];

/* Night or day glass. The choice stays on this phone or computer. */
const LOOK = "lernvo-admin-look";
const looks = new Set<() => void>();
const readLook = () => {
  try {
    return localStorage.getItem(LOOK) === "day" ? "day" : "night";
  } catch {
    return "night";
  }
};
const useLook = () => useSyncExternalStore((f) => { looks.add(f); return () => looks.delete(f); }, readLook, () => "night");
const turn = (look: string) => {
  try {
    localStorage.setItem(LOOK, look);
  } catch {}
  looks.forEach((f) => f());
};

const Brand = () => (
  <a href="#home" className="ad-brand">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src="/front/logo-amber.webp" alt="" width={45} height={28} />
    <span>Lernvo AI <small>Admin</small></span>
  </a>
);

/** The empty frame, shown at once while the login is checked. */
const Frame = ({ look }: { look: string }) => (
  <div className="ad" data-look={look}>
    <div className="ad-side"><Brand /></div>
    <div className="ad-body">
      <header className="ad-top"><Brand /></header>
      <main className="ad-main"><div className="ad-load" role="status" aria-label="Opening your panel"><i /><i /><i /></div></main>
    </div>
  </div>
);

/** Shown in the website screens while the Firebase database is open to everyone. */
function Rules({ again }: { again: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <section className="ad-card ad-setup">
      <h2>Close your Firebase database, one time</h2>
      <p>Your website saves in Firebase. Right now the database lets anyone in. With these rules only you can change your website. After that, Publish works.</p>
      <ol>
        <li>
          <button className="ad-btn line" onClick={() => navigator.clipboard.writeText(RULES).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy the rules"}</button>
        </li>
        <li>
          Open <a href="https://console.firebase.google.com/project/lernvo-ai-9c429/firestore/rules" target="_blank" rel="noopener">the rules of your database</a>. Delete everything in the box and paste.
        </li>
        <li>Press <b>Publish</b> there and wait one minute.</li>
      </ol>
      <button className="ad-btn full" onClick={again}>I have done this, check again</button>
    </section>
  );
}

export default function Admin() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const look = useLook();
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<ApiError | null>(null);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.admin = look;
    return () => {
      delete root.dataset.admin;
    };
  }, [look]);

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
      <div className="ad" data-look={look}>
        <main className="ad-notice ad-card">
          <h1>{error.code === "not-admin" ? "This page is only for the admin" : "Please log in again"}</h1>
          <p>{error.message}</p>
          <button
            className="ad-btn full"
            onClick={async () => {
              forget();
              await logout();
              router.replace("/login?next=/admin");
            }}
          >
            Log in with the admin account
          </button>
        </main>
      </div>
    );
  if (!user) return <Frame look={look} />;
  return (
    <div className="ad" data-look={look}>
      <UiProvider>
        <Shell key={user.uid} user={user} look={look} content={content} error={error} again={() => { setError(null); setRound(round + 1); }} onLogout={logout} />
      </UiProvider>
    </div>
  );
}

type Site = { changed: string[]; workshops: string[]; colleges: string[] };

const Side = memo(function Side({ screen, part, requests, waiting, changed }: { screen: string; part: string; requests: number; waiting: number; changed: string }) {
  const count = (id: string) => (id === "requests" ? requests : id === "certificates" ? waiting : 0);
  const open = changed.split(" ");
  return (
    <nav className="ad-side" aria-label="Admin">
      <Brand />
      <div className="ad-nav">
        <h2>Every day</h2>
        {SCREENS.map((x) => (
          <a key={x.id} href={`#${x.id}`} aria-current={x.id === screen ? "page" : undefined}>
            <AIcon name={x.icon} />
            {x.label}
            {count(x.id) > 0 && <strong>{count(x.id)}</strong>}
          </a>
        ))}
        <h2>Your website</h2>
        {PARTS.map((x) => (
          <a key={x.id} href={`#website/${x.id}`} aria-current={screen === "website" && x.id === part ? "page" : undefined}>
            <AIcon name={x.id as AdminIcon} />
            {x.label}
            {open.includes(x.id) && <i title="Not published yet" />}
          </a>
        ))}
      </div>
    </nav>
  );
});

/** The frame around every screen: the side menu on a computer, the bottom menu on a phone. */
function Shell({ user, look, content, error, again, onLogout }: { user: User; look: string; content: Content | null; error: ApiError | null; again: () => void; onLogout: () => Promise<void> }) {
  const place = useHash() || "home";
  const [screen, ...more] = place.split("/").map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  const all = useAll(user);
  const { tell } = useUi();
  const [site, setSite] = useState<Site>({ changed: [], workshops: [], colleges: [] });
  const [find, setFind] = useState(false);
  const [menu, setMenu] = useState(false);
  const main = useRef<HTMLElement>(null);
  const inSite = screen === "website";
  const part = inSite ? (more[0] ?? "") : "";

  const before = useRef(place);
  useEffect(() => {
    if (before.current === place) return;
    before.current = place;
    scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [place]);

  // Ctrl K or ⌘K opens the search from anywhere.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFind(true);
      }
      if (e.key === "Escape") setMenu(false);
    };
    addEventListener("keydown", on);
    return () => removeEventListener("keydown", on);
  }, []);

  const { load, data } = all;
  const requests = useMemo(() => data?.requests.filter((r) => r.status === "new").length ?? 0, [data]);
  const waiting = useMemo(() => data?.certificates.filter((c) => c.status === "waiting").length ?? 0, [data]);
  const name = (user.displayName || "Vishal").split(" ")[0];
  const count = (id: string) => (id === "requests" ? requests : id === "certificates" ? waiting : 0);
  const refresh = async () => {
    await load();
    tell("Up to date");
  };
  const leave = async () => {
    forget();
    await onLogout();
    location.assign("/");
  };
  return (
    <>
      <Side screen={screen} part={part} requests={requests} waiting={waiting} changed={site.changed.join(" ")} />
      <div className="ad-body">
        <header className="ad-top">
          <Brand />
          <button className="ad-find-open" onClick={() => setFind(true)}><AIcon name="find" /><span>Find anything</span></button>
          <button className={`ad-icon ${all.busy ? "spin" : ""}`} aria-label="Load the newest numbers" title="Load the newest numbers" disabled={all.busy} onClick={() => void refresh()}><AIcon name="refresh" /></button>
          <div className="ad-menu">
            <button className="ad-icon" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><AIcon name="more" /></button>
            {menu && (
              <>
                <button className="ad-shade" aria-label="Close the menu" tabIndex={-1} onClick={() => setMenu(false)} />
                <div onClick={() => setMenu(false)}>
                  <p>{user.displayName || name}<small>{user.email}</small></p>
                  <a className="only-phone" href="#visitors"><AIcon name="visitors" />Visitors</a>
                  <a href="/" target="_blank" rel="noopener"><AIcon name="open" />See website</a>
                  <button onClick={() => turn(look === "day" ? "night" : "day")}><AIcon name={look === "day" ? "moon" : "sun"} />{look === "day" ? "Dark look" : "Light look"}</button>
                  <button onClick={() => void leave()}><AIcon name="out" />Log out</button>
                </div>
              </>
            )}
          </div>
        </header>
        <main ref={main} tabIndex={-1} className="ad-main">
          {all.error && data && <p className="ad-stale" role="alert"><AIcon name="warn" />{all.error.message} You are looking at older numbers.</p>}
          {screen === "requests" ? <Requests user={user} from={all} />
            : screen === "students" ? (more[0] ? <OneStudent key={more[0]} user={user} id={more[0]} go={go} all={all} /> : <Students from={all} go={go} />)
            : screen === "certificates" ? <Certificates user={user} from={all} go={go} making={more[0] === "make"} workshops={site.workshops} colleges={site.colleges} />
            : screen === "visitors" ? <Visitors from={all} go={go} />
            : !inSite ? <Home from={all} name={name} go={go} /> : null}
          {inSite && content && !content.locked && <Rules again={again} />}
          {content ? <Website key={String(content.locked)} user={user} content={content} open={inSite} part={part} at={more[1] ?? null} onState={setSite} />
            : inSite && (error ? (
              <div className="ad-none">
                <p>{error.message}</p>
                <button className="ad-btn line" onClick={again}>Try again</button>
              </div>
            ) : <div className="ad-load" role="status" aria-label="Loading"><i /><i /><i /></div>)}
        </main>
      </div>
      <nav className="ad-tabbar" aria-label="Admin menu">
        {TABS.map((x) => (
          <a key={x.id} href={`#${x.id}`} aria-current={x.id === screen || (x.id === "home" && screen === "visitors") ? "page" : undefined}>
            <AIcon name={x.icon} />
            {x.label}
            {count(x.id) > 0 && <strong>{count(x.id)}</strong>}
            {x.id === "website" && site.changed.length > 0 && <i title="Not published yet" />}
          </a>
        ))}
      </nav>
      {find && <Find all={data} onClose={() => setFind(false)} go={go} />}
    </>
  );
}

/** Editing the website. It stays open behind the other screens, so changes that are not published are never lost. */
function Website({ user, content, open, part, at: entryId, onState }: { user: User; content: Content; open: boolean; part: string; at: string | null; onState: (s: Site) => void }) {
  const { ask, tell } = useUi();
  // Changes that were not published before the page was closed come back, unless the website changed since then.
  const [start] = useState(() => {
    let draft: Draft | null = null;
    try {
      draft = JSON.parse(localStorage.getItem(DRAFT) ?? "null");
    } catch {}
    const keep = Object.entries(draft?.changes ?? {}).filter(([id]) => partById(id) && draft!.base[id] === content.base[id]);
    return { data: { ...content.data, ...Object.fromEntries(keep) }, back: keep.length > 0, lost: Object.keys(draft?.changes ?? {}).length > keep.length };
  });
  const [saved, setSaved] = useState(content.data);
  const [base, setBase] = useState(content.base);
  const [data, setData] = useState<Record<string, unknown>>(start.data);
  const [views, setViews] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState<(Problem & { part: string })[]>([]);
  const [message, setMessage] = useState(start.lost ? "Some older unpublished changes could not be brought back, because the website was changed since then." : start.back ? "Your unpublished changes are still here." : "");
  const [live, setLive] = useState(false);

  // Only the parts that were touched are compared, and the list stays the same object while it says the same.
  const touched = PARTS.filter((p) => !same(data[p.id], saved[p.id])).map((p) => p.id).join(" ");
  const changed = useMemo(() => (touched ? touched.split(" ") : []), [touched]);

  useEffect(() => {
    const t = setTimeout(() => {
      try {
        if (!changed.length) localStorage.removeItem(DRAFT);
        else localStorage.setItem(DRAFT, JSON.stringify({ base, changes: Object.fromEntries(changed.map((id) => [id, data[id]])) } satisfies Draft));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [changed, data, base]);

  useEffect(() => {
    if (!changed.length) return;
    const ask = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [changed.length]);

  const photos = useMemo(
    () => ({
      send: async (file: File) => {
        const done = await upload(user, file);
        setViews((x) => ({ ...x, [done.path]: done.view }));
        return done.path;
      },
      view: (path: string) => views[path] ?? path,
    }),
    [user, views]
  );

  const show = useCallback((id: string, i: number | null = null) => go(i === null ? `website/${id}` : `website/${id}/${i}`), []);
  const entry = entryId === null || !/^\d+$/.test(entryId) ? null : Number(entryId);
  const { workshops, colleges } = data;
  useEffect(() => {
    const names = (v: unknown) => ((v as Item[]) ?? []).map((x) => String(x.name ?? "")).filter(Boolean);
    onState({ changed, workshops: names(workshops), colleges: names(colleges) });
  }, [changed, workshops, colleges, onState]);

  const set = (id: string, value: unknown) => {
    setData((d) => ({ ...d, [id]: value }));
    setBad([]);
    setMessage("");
    setLive(false);
  };

  /** Opens the box a problem is in. */
  const jump = (b: Problem & { part: string }) => {
    const p = partById(b.part)!;
    const list = data[b.part];
    if (!p.one) return go(`website/${b.part}/${b.k ?? ""}`);
    const at = Array.isArray(list) ? list.findIndex((x: Item) => b.at.startsWith(String(x[p.name!] || "\0"))) : -1;
    show(b.part, at < 0 ? null : at);
  };

  const publish = async () => {
    const problems = changed.flatMap((id) => checkPart(partById(id)!, data[id]).bad.map((b) => ({ ...b, part: id })));
    setBad(problems);
    if (problems.length) {
      setMessage("");
      return jump(problems[0]);
    }
    setBusy(true);
    setMessage("");
    try {
      const done = await post<{ base: Record<string, string>; data: Record<string, unknown> }>(user, "publish", { base, changes: Object.fromEntries(changed.map((id) => [id, data[id]])) });
      setSaved((s) => ({ ...s, ...done.data }));
      setData((d) => ({ ...d, ...done.data }));
      setBase((b) => ({ ...b, ...done.base }));
      setLive(true);
      tell("Published. Your website is updated.");
      // The new pages are made now, so the first visitor does not wait for them.
      for (const page of new Set(["/", ...changed.map((id) => partById(id)!.page ?? "/")])) void fetch(page.split("#")[0] || "/", { cache: "no-store" }).catch(() => {});
    } catch (e) {
      setMessage((e as Error).message);
    }
    setBusy(false);
  };

  const discard = async () => {
    if ((await ask({ title: "Throw away your changes?", danger: true, yes: "Throw away", points: [`Everything you changed in ${changed.map((id) => partById(id)!.label).join(", ")} is lost.`, "Your website stays as visitors see it now."] })) === null) return;
    setData(saved);
    if (entry !== null) show(part);
    setBad([]);
    setMessage("");
    tell("Changes thrown away");
  };

  const pages = useMemo(() => {
    const list = (v: unknown) => (v as Item[]) ?? [];
    return [
      ["/workshops", "All workshops"],
      ...list(workshops).filter((w) => !w._new).map((w) => [`/workshops/${w.id}`, `Workshop: ${w.name}`]),
      ["/courses", "All courses"],
      ...list(data.courses).filter((c) => !c._new).map((c) => [`/courses/${c.id}`, `Course: ${c.name}`]),
      ["/#colleges", "Form for colleges"], ["/#companies", "Form for companies"], ["/blog", "Blog"], ["/colleges", "Our colleges"], ["/about", "About us"], ["/verify", "Check a certificate"], ["/play", "Games"], ["/login", "Login"], ["/", "Front page"],
    ] as [string, string][];
  }, [workshops, data.courses]);

  const p = open ? partById(part) : undefined;
  return (
    <Photos.Provider value={photos}><Pages.Provider value={pages}>
      {open && !p && (
        <>
          <div className="ad-title"><h1>Your website</h1><p>Choose what you want to change. Visitors see nothing new until you press Publish.</p></div>
          <ul className="ad-hub">
            {PARTS.map((x) => {
              const size = Array.isArray(data[x.id]) ? (data[x.id] as Item[]).length : null;
              return (
                <li key={x.id}>
                  <a href={`#website/${x.id}`}>
                    <AIcon name={x.id as AdminIcon} />
                    <b>{x.label}</b>
                    <small>{x.about}</small>
                    {changed.includes(x.id) ? <em>Not published yet</em> : size === 0 ? <em className="off">Empty, so visitors do not see it</em> : size !== null ? <em className="ok">{size} {size === 1 ? x.one : x.id === "posts" ? "posts" : x.label.toLowerCase()}</em> : null}
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {p && (p.one ? (
        <List key={part} p={p} list={data[part] as Item[]} entry={entry} onEntry={(i) => show(part, i)} onChange={(v) => set(part, v)} />
      ) : (
        <>
          <a className="ad-back only-phone" href="#website"><AIcon name="back" />Your website</a>
          <Title p={p} />
          <Form key={part} fields={p.fields} value={data[part] as Item} onChange={(v) => set(part, v)} wanted={entryId} />
        </>
      ))}

      <div className={`ad-bar ${changed.length || live || message || bad.length ? "on" : ""}`}>
          {bad.length > 0 && (
            <ul className="ad-bad" role="alert">
              {bad.slice(0, 6).map((b, i) => (
                <li key={i}>
                  <button onClick={() => jump(b)}>
                    <b>{b.at}</b> {b.text}
                  </button>
                </li>
              ))}
              {bad.length > 6 && <li>and {bad.length - 6} more</li>}
            </ul>
          )}
          <div className="ad-bar-in">
            <p role="status">
              {busy ? "Publishing…"
                : message ? message
                : changed.length ? `Not published yet: ${changed.map((id) => partById(id)!.label).join(", ")}`
                : live ? "Your changes are live on your website." : ""}
              {changed.length > 0 && !busy && !message && <small>Visitors still see the old version.</small>}
            </p>
            {changed.length > 0 && (
              <>
                <button className="ad-btn plain" disabled={busy} onClick={() => void discard()}>
                  Discard
                </button>
                <button className="ad-btn full" disabled={busy} onClick={publish}>
                  Publish
                </button>
              </>
            )}
            {!changed.length && live && (
              <>
                <a className="ad-btn full" href={p?.page ?? "/"} target="_blank" rel="noopener">See it</a>
                <button className="ad-icon" aria-label="Close" onClick={() => setLive(false)}><AIcon name="close" /></button>
              </>
            )}
          </div>
        </div>
    </Pages.Provider></Photos.Provider>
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
  const { ask } = useUi();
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
        <button className="ad-back" onClick={() => onEntry(null)}><AIcon name="back" />{p.label}</button>
        <div className="ad-title">
          <h1>{String(item[p.name!] ?? "") || `New ${p.one}`}</h1>
          {at && !item._new && <p>lernvoai.com{at}</p>}
          {fixed && <p>This course has its own lesson pages, so only the details below can be changed here.</p>}
        </div>
        <Form fields={fixed ? p.fields.filter((f) => f.k !== "modules" && f.k !== "status") : p.fields} value={item} onChange={(v) => change(v as Item)} />
        {!fixed && (
          <button
            className="ad-btn danger"
            onClick={async () => {
              const name = String(item[p.name!] ?? "");
              const points = ["It leaves your website when you press Publish.", "Until then you can bring it back with Discard.", ...(at && !item._new ? ["Its page is gone too, so old links and Google results to it stop working."] : [])];
              if ((await ask({ title: `Delete ${name ? `“${name}”` : `this ${p.one}`}?`, danger: true, yes: `Delete ${p.one}`, points })) === null) return;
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
      <a className="ad-back only-phone" href="#website"><AIcon name="back" />Your website</a>
      <div className="ad-list-top">
        <Title p={p} />
        <button className="ad-btn full" onClick={add}><AIcon name="plus" />Add {p.one}</button>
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
                  <button aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><AIcon name="up" /></button>
                  <button aria-label="Move down" disabled={i === list.length - 1} onClick={() => move(i, i + 1)}><AIcon name="down" /></button>
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
