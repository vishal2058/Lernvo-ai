"use client";

import { createContext, memo, useContext, useEffect, useId, useRef, useState } from "react";
import Rich from "@/components/Rich";
import { blank, LIMIT, tidyLink, type Field } from "@/lib/content/schema";
import { AIcon } from "./parts";
import { useStable } from "./store";
import { useUi } from "./ui";

type Data = Record<string, unknown>;
export const Photos = createContext<{ send: (f: File) => Promise<string>; view: (path: string) => string }>({ send: async () => "", view: (p) => p });

export function Thumb({ src, className = "" }: { src: string; className?: string }) {
  const { view } = useContext(Photos);
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={view(src)} alt="" loading="lazy" decoding="async" className={className} />;
}

function PhotoButton({ label, onDone, className }: { label: string; onDone: (path: string) => void; className: string }) {
  const { send } = useContext(Photos);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <>
      <button type="button" className={className} disabled={busy} onClick={() => input.current?.click()}>
        {busy ? "Uploading…" : label}
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          setBusy(true);
          setError("");
          try {
            onDone(await send(file));
          } catch (err) {
            setError((err as Error).message);
          }
          setBusy(false);
        }}
      />
      {error && <span className="ad-error" role="alert">{error}</span>}
    </>
  );
}

/** Pages of this website that a link can open, as [address, name]. */
export const Pages = createContext<[string, string][]>([]);

function PagePick({ id, value, need, onChange }: { id: string; value: string; need?: boolean; onChange: (v: string) => void }) {
  const pages = useContext(Pages);
  const link = tidyLink(value);
  const known = !link || pages.some(([p]) => p === link);
  const [other, setOther] = useState(!known);
  return (
    <>
      <select id={id} value={other ? "other" : link} onChange={(e) => { setOther(e.target.value === "other"); onChange(e.target.value === "other" ? "" : e.target.value); }}>
        <option value="">{need ? "Choose a page" : "Nothing, it is only text"}</option>
        {pages.map(([p, name]) => <option key={p} value={p}>{name}</option>)}
        <option value="other">Another website or link</option>
      </select>
      {other && <input type="text" inputMode="url" autoCapitalize="none" aria-label="The link" placeholder="https://" value={value} onChange={(e) => onChange(e.target.value)} />}
      {value.trim() && !link && <small className="ad-hint">“{value.trim()}” is not a link, so it will not be used. Put words in the message box instead.</small>}
    </>
  );
}

function RichBox({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLTextAreaElement>(null);
  const [look, setLook] = useState(false);
  const put = (before: string, after = "", sample = "") => {
    const el = box.current;
    if (!el) return;
    const { selectionStart: a, selectionEnd: b } = el;
    const line = /^(#|-|>|1)/.test(before);
    const start = line && a > 0 && value[a - 1] !== "\n" ? "\n" : "";
    const words = value.slice(a, b) || sample;
    onChange(value.slice(0, a) + start + before + words + after + value.slice(b));
    const from = a + start.length + before.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(from, from + words.length);
    });
  };
  return (
    <div className="ad-rich">
      <div className="ad-tools">
        {!look && (
          <>
            <button type="button" onClick={() => put("## ", "", "Heading")}>Heading</button>
            <button type="button" onClick={() => put("**", "**", "bold words")}><b>Bold</b></button>
            <button type="button" onClick={() => put("- ", "", "First point")}>List</button>
            <button type="button" onClick={() => put("[", "](https://)", "link words")}>Link</button>
            <PhotoButton label="Photo" className="" onDone={(path) => put(`\n\n![`, `](${path})\n\n`, "What the photo shows")} />
          </>
        )}
        <button type="button" className="ad-look" aria-pressed={look} onClick={() => setLook(!look)}>
          {look ? "Back to writing" : "Preview"}
        </button>
      </div>
      {look ? <div className="ad-view">{value.trim() ? <Rich text={value} /> : <p className="ad-help">Nothing written yet.</p>}</div> : <textarea ref={box} id={id} value={value} rows={14} onChange={(e) => onChange(e.target.value)} />}
    </div>
  );
}

function Items({ f, value, onChange }: { f: Field; value: Data[]; onChange: (v: Data[]) => void }) {
  const [open, setOpen] = useState<number | null>(null);
  const { ask } = useUi();
  const move = (i: number, to: number) => {
    const next = [...value];
    next.splice(to, 0, next.splice(i, 1)[0]);
    onChange(next);
    setOpen(open === i ? to : open === to ? i : open);
  };
  return (
    <div className="ad-items">
      {value.map((item, i) => (
        <div key={i} className={`ad-item ${open === i ? "open" : ""}`}>
          <div className="ad-item-top">
            <button type="button" className="ad-item-name" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
              {String(item[f.name!] ?? "") || <i>Not filled in yet</i>}
            </button>
            <button type="button" aria-label="Move up" disabled={i === 0} onClick={() => move(i, i - 1)}><AIcon name="up" /></button>
            <button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => move(i, i + 1)}><AIcon name="down" /></button>
            <button type="button" className="ad-del" onClick={async () => { if (String(item[f.name!] ?? "") && (await ask({ title: `Remove “${String(item[f.name!])}”?`, danger: true, yes: "Remove", points: ["It leaves your website when you press Publish.", "Until then you can bring it back with Discard."] })) === null) return; onChange(value.filter((_, n) => n !== i)); setOpen(null); }}>Remove</button>
          </div>
          {open === i && <Form fields={f.fields!} value={item} onChange={(v) => onChange(value.map((x, n) => (n === i ? v : x)))} />}
        </div>
      ))}
      {value.length < (f.max ?? 100) && (
        <button type="button" className="ad-btn line" onClick={() => { onChange([...value, blank(f.fields!)]); setOpen(value.length); }}>
          Add
        </button>
      )}
    </div>
  );
}

/** A block that opens. What is inside is made only when it is opened, so long pages open fast. */
function Group({ label, open: first, wanted, children }: { label: string; open?: boolean; wanted?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(Boolean(first || wanted));
  const ref = useRef<HTMLDetailsElement>(null);
  const [asked, setAsked] = useState(wanted);
  if (asked !== wanted) {
    setAsked(wanted);
    if (wanted) setOpen(true);
  }
  useEffect(() => {
    if (!wanted) return;
    // After the page itself has gone back to the top.
    const t = requestAnimationFrame(() => ref.current?.scrollIntoView({ block: "start" }));
    return () => cancelAnimationFrame(t);
  }, [wanted]);
  return (
    <details ref={ref} className="ad-group" open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>{label}<AIcon name="down" /></summary>
      {open && children}
    </details>
  );
}

const One = memo(function One({ f, value, onField, wanted }: { f: Field; value: unknown; onField: (k: string, v: unknown) => void; wanted?: boolean }) {
  const id = useId();
  const onChange = (v: unknown) => onField(f.k, v);
  if (f.t === "keep") return null;
  if (f.t === "group")
    return (
      <Group label={f.label} open={f.open} wanted={wanted}>
        <Form fields={f.fields!} value={(value ?? {}) as Data} onChange={onChange} />
      </Group>
    );
  if (f.t === "yes")
    return (
      <div className="ad-field">
        <label className="ad-switch">
          <input type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          <span>{f.label}</span>
        </label>
        {f.help && <small className="ad-help">{f.help}</small>}
      </div>
    );
  const text = typeof value === "string" ? value : "";
  const most = f.t === "text" || f.t === "long" || f.t === "link" ? (f.max ?? LIMIT[f.t]) : undefined;
  const body = (
    <div className="ad-field">
      {f.t === "image" || f.t === "items" ? <span className="ad-label">{f.label}{f.need && " *"}</span> : <label htmlFor={id}>{f.label}{f.need && " *"}</label>}
      {f.page ? (
        <PagePick id={id} value={text} need={f.need} onChange={onChange} />
      ) : f.t === "text" || f.t === "link" || f.t === "date" ? (
        <input id={id} type={f.t === "date" ? "date" : "text"} inputMode={f.t === "link" ? "url" : undefined} autoCapitalize={f.t === "link" ? "none" : undefined} placeholder={f.t === "link" ? "https://" : undefined} maxLength={most && Math.max(most, text.length)} value={text} onChange={(e) => onChange(e.target.value)} />
      ) : f.t === "long" ? (
        <textarea id={id} rows={3} maxLength={most && Math.max(most, text.length)} value={text} onChange={(e) => onChange(e.target.value)} />
      ) : f.t === "rich" ? (
        <RichBox id={id} value={text} onChange={onChange} />
      ) : f.t === "list" ? (
        <textarea id={id} rows={Math.max(4, (value as string[])?.length + 1)} value={((value as string[]) ?? []).join("\n")} onChange={(e) => onChange(e.target.value.split("\n"))} />
      ) : f.t === "pick" ? (
        <select id={id} value={text} onChange={(e) => onChange(e.target.value)}>
          {f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ) : f.t === "image" ? (
        <div className="ad-photo">
          {text ? <Thumb src={text} /> : <span className="ad-empty">No photo</span>}
          <div>
            <PhotoButton label={text ? "Change photo" : "Choose photo"} className="ad-btn line" onDone={onChange} />
            {text && <button type="button" className="ad-btn plain" onClick={() => onChange("")}>Remove</button>}
          </div>
        </div>
      ) : (
        <Items f={f} value={(value as Data[]) ?? []} onChange={onChange} />
      )}
      {f.t === "list" && <small className="ad-help">Write one on each line.</small>}
      {f.help && <small className="ad-help">{f.help}</small>}
      {f.t === "link" && !f.page && text.trim() && !tidyLink(text) && <small className="ad-hint">This is not a link yet, so it will not be used.</small>}
      {most && text.length > most ? <small className="ad-error">{text.length} of {most} letters. Please make it shorter.</small> : most && text.length > most * 0.85 ? <small className="ad-help">{text.length} of {most} letters</small> : null}
    </div>
  );
  // On the front page every block opens on its own, so the long form stays easy to scan.
  return f.t === "items" && f.name && !f.need && f.k !== "photos" && f.k !== "modules" && f.k !== "steps" ? (
    <Group label={f.label} wanted={wanted}>{body}</Group>
  ) : body;
});

export function Form({ fields, value, onChange, wanted }: { fields: Field[]; value: Data; onChange: (v: Data) => void; wanted?: string | null }) {
  const onField = useStable((k: string, v: unknown) => onChange({ ...value, [k]: v }));
  return (
    <div className="ad-form">
      {fields.map((f) => (
        <One key={f.k} f={f} value={value[f.k]} onField={onField} wanted={wanted === f.k} />
      ))}
    </div>
  );
}
