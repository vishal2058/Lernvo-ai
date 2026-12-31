"use client";

import { useMemo, useState } from "react";
import { PARTS } from "@/lib/content/schema";
import type { All } from "./store";
import { AIcon, type AdminIcon } from "./parts";
import { Dialog } from "./ui";

type Hit = { key: string; icon: AdminIcon; name: string; where: string; to: string; words: string };

const SCREENS: Hit[] = [
  ["home", "Home", "What is waiting and today’s numbers", "start dashboard"],
  ["requests", "Requests", "Colleges and companies that wrote to you", "enquiry leads phone whatsapp call"],
  ["students", "Students", "Everyone with an account", "users block delete download list excel"],
  ["certificates", "Certificates", "Approve, make, download, cancel", "workshop approve"],
  ["visitors", "Visitors", "Visits, pages and where people come from", "analytics traffic views"],
].map(([id, name, where, words]) => ({ key: id, icon: id as AdminIcon, name, where, to: id, words }));

/** Every setting of the website by its own name, so “phone” or “headline” leads to the right box. */
const SETTINGS: Hit[] = PARTS.flatMap((p) => [
  { key: p.id, icon: p.id as AdminIcon, name: p.label, where: p.about, to: `website/${p.id}`, words: "website edit" },
  ...(p.one ? [] : p.fields.flatMap((g) => [
    { key: `${p.id}/${g.k}`, icon: p.id as AdminIcon, name: g.label, where: `Your website, ${p.label}`, to: `website/${p.id}/${g.k}`, words: "" },
    ...(g.t === "group" ? g.fields!.map((f) => ({ key: `${p.id}/${g.k}/${f.k}`, icon: p.id as AdminIcon, name: f.label, where: `${p.label}, ${g.label}`, to: `website/${p.id}/${g.k}`, words: "" })) : []),
  ])),
]);

export function Find({ all, onClose, go }: { all: All | null; onClose: () => void; go: (to: string) => void }) {
  const [text, setText] = useState("");
  const [at, setAt] = useState(0);
  const q = text.trim().toLowerCase();
  const people = useMemo<Hit[]>(
    () => [
      ...(all?.requests ?? []).map((r): Hit => ({ key: `r${r.id}`, icon: "requests", name: r.place, where: `Request from ${r.name}`, to: "requests", words: `${r.phone} ${r.topic}` })),
      ...(all?.students ?? []).map((p): Hit => ({ key: `s${p.id}`, icon: "students", name: p.name || p.email, where: p.email, to: `students/${p.id}`, words: "" })),
    ],
    [all]
  );
  const hits = useMemo(() => {
    if (!q) return [...SCREENS, ...SETTINGS.filter((h) => !h.key.includes("/"))];
    const words = q.split(/\s+/);
    const rank = (h: Hit) => (h.name.toLowerCase().startsWith(q) ? 0 : h.name.toLowerCase().includes(q) ? 1 : 2);
    return [...SCREENS, ...SETTINGS, ...people]
      .filter((h) => { const t = `${h.name} ${h.where} ${h.words}`.toLowerCase(); return words.every((w) => t.includes(w)); })
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, 30);
  }, [q, people]);
  const open = (h?: Hit) => {
    if (!h) return;
    onClose();
    go(h.to);
  };
  return (
    <Dialog onClose={onClose} label="Find anything" className="find">
      <div className="ad-finder">
        <div className="ad-finder-in">
          <AIcon name="find" />
          <input
            autoFocus
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls="ad-hits"
            aria-activedescendant={hits[at] ? `ad-hit-${at}` : undefined}
            aria-label="Find anything"
            placeholder="Try “phone”, “headline” or a student’s name"
            value={text}
            onChange={(e) => { setText(e.target.value); setAt(0); }}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); open(hits[at]); }
              if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
              e.preventDefault();
              const to = Math.max(0, Math.min(hits.length - 1, at + (e.key === "ArrowDown" ? 1 : -1)));
              setAt(to);
              document.getElementById(`ad-hit-${to}`)?.scrollIntoView({ block: "nearest" });
            }}
          />
          <button className="ad-icon" aria-label="Close" onClick={onClose}><AIcon name="close" /></button>
        </div>
        <ul id="ad-hits" role="listbox" aria-label="Results">
          {hits.map((h, i) => (
            <li key={h.key} id={`ad-hit-${i}`} role="option" aria-selected={i === at} onClick={() => open(h)} onPointerMove={() => setAt(i)}>
              <AIcon name={h.icon} />
              <span><b>{h.name}</b><small>{h.where}</small></span>
            </li>
          ))}
        </ul>
        {!hits.length && <p className="ad-finder-none">Nothing found for “{text}”. Try a shorter word.</p>}
      </div>
    </Dialog>
  );
}
