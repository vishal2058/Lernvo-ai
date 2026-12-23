"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Lang, Mcq } from "@/lib/python-course";
import { CHAPTERS, courseHref, PASS } from "@/lib/python-course/info";
import type { Certificate } from "@/lib/study";
import { certificateId, drawCertificate } from "./certificate";
import type { Item } from "./ChapterList";
import Quiz from "./Quiz";
import { useLearner } from "./useLearner";
import { WORDS } from "./words";

type Given = Certificate & { status: "waiting" | "approved" | "rejected" | "cancelled"; note: string };

/** The last step: 21 questions, then a certificate with the learner's name. */
export default function FinalTest({ items, lang }: { items: Item[]; lang: Lang }) {
  const w = WORDS[lang];
  const { user, loading, study } = useLearner();
  const [paper, setPaper] = useState<Mcq[] | null>(null);
  const [result, setResult] = useState<{ score: number; wrong: number[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [rename, setRename] = useState(false);
  const [server, setServer] = useState<Given | null | undefined>(undefined);
  useEffect(() => {
    if (!user) return;
    let on = true;
    user.getIdToken().then((t) => fetch("/api/certificate", { headers: { Authorization: `Bearer ${t}` } })).then((r) => r.json()).then((r) => on && setServer(r.certificate ?? null)).catch(() => on && setServer(null));
    return () => {
      on = false;
    };
  }, [user]);
  /** Asks for the certificate. null: this website has no private storage yet. */
  const ask = async (name: string, score: number): Promise<Given | null | "error"> => {
    try {
      const r = await fetch("/api/certificate", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user!.getIdToken()}` }, body: JSON.stringify({ name, score }) });
      const j = await r.json();
      return j.off ? null : (j.certificate ?? "error");
    } catch {
      return "error";
    }
  };
  const left = items.filter((c) => !study.lessons[c.slug]?.done);

  const start = async () => {
    try {
      const all = (await (await fetch(`/course/python/final.${lang}.json`)).json()) as Mcq[][];
      setPaper(all.map((q) => q[Math.floor(Math.random() * q.length)]));
      setResult(null);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };
  if (loading) return <section className="lk-card lk-gate"><span className="lk-spin" /></section>;
  if (!user)
    return (
      <section className="lk-card lk-gate">
        <p>{w.finalLogin}</p>
        <Link className="lk-btn is-big" href={`/login?next=${encodeURIComponent(courseHref(lang, "certificate"))}`}>{w.gateL}</Link>
        <Link className="lk-text" href={courseHref(lang)}>{w.all}</Link>
      </section>
    );
  // The admin decides about certificates. Until the private storage answers "off", its word counts.
  if (server === undefined) return <section className="lk-card lk-gate"><span className="lk-spin" /></section>;
  if (server && !rename)
    return server.status === "approved" ? <Show cert={server} lang={lang} /> : <Waiting cert={server} lang={lang} onEdit={server.status === "cancelled" ? undefined : () => setRename(true)} />;
  if (server === null && study.cert && !rename) return <Show cert={study.cert} lang={lang} onEdit={() => setRename(true)} />;
  if (study.exam >= PASS && !paper && (server === null || rename))
    return <Name lang={lang} start={(server?.name || study.cert?.name) ?? user.displayName ?? ""} score={study.exam} onSave={async (name) => {
      const c = await ask(name, study.exam);
      if (c === "error") return false;
      if (c) setServer(c);
      // No private storage yet: the certificate is made on this device, as before.
      else study.saveCertificate({ name, score: study.exam, date: study.cert?.date ?? new Date().toISOString(), id: certificateId(user.uid) });
      setRename(false);
      return true;
    }} />;
  if (left.length)
    return (
      <section className="lk-card">
        <h2>{w.finalLock}</h2>
        <p>{w.finalLockP}</p>
        <ul className="lk-left">{left.map((c) => <li key={c.slug}><Link href={courseHref(lang, c.slug)}>{c.n}. {c.title}</Link></li>)}</ul>
      </section>
    );
  if (paper && !result)
    return (
      <section className="lk-card">
        <Quiz questions={paper} lang={lang} test onDone={(score, wrong) => {
          setResult({ score, wrong });
          study.finishExam(score);
          if (score >= PASS) setPaper(null);
        }} />
      </section>
    );
  return (
    <section className="lk-card lk-gate">
      {result ? (
        <>
          <h2>{w.failed}</h2>
          <p><b>{w.score}: {result.score} / {CHAPTERS}.</b> {w.failedP}</p>
          <ul className="lk-left">{result.wrong.map((i) => <li key={i}><Link href={courseHref(lang, items[i].slug)}>{items[i].n}. {items[i].title}</Link></li>)}</ul>
        </>
      ) : <p>{w.finalP}</p>}
      {failed && <p role="alert">{w.offline}</p>}
      <button className="lk-btn is-big" onClick={start}>{result ? w.tryTest : w.finalGo}</button>
    </section>
  );
}

function Name({ lang, start, score, onSave }: { lang: Lang; start: string; score: number; onSave: (name: string) => Promise<boolean> }) {
  const w = WORDS[lang];
  const [name, setName] = useState(start);
  const [state, setState] = useState<"" | "busy" | "error">("");
  return (
    <form className="lk-card lk-gate" onSubmit={async (e) => { e.preventDefault(); if (name.trim().length < 2) return; setState("busy"); if (!(await onSave(name.trim().replace(/\s+/g, " ")))) setState("error"); }}>
      <h2>{w.passed}</h2>
      <p><b>{w.score}: {score} / {CHAPTERS}</b></p>
      <label>{w.nameT}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" /></label>
      <p>{w.nameP}</p>
      {state === "error" && <p role="alert">{w.offline}</p>}
      <button className="lk-btn is-big" disabled={state === "busy"}>{w.nameB}</button>
    </form>
  );
}

function Show({ cert, lang, onEdit }: { cert: Certificate; lang: Lang; onEdit?: () => void }) {
  const w = WORDS[lang];
  const [src, setSrc] = useState("");
  useEffect(() => {
    let on = true;
    void drawCertificate(cert).then((s) => on && setSrc(s));
    return () => {
      on = false;
    };
  }, [cert]);
  return (
    <section className="lk-card lk-gate lk-cert">
      <h2>{w.certDone}</h2>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src ? <img src={src} alt={`Lernvo AI Python certificate for ${cert.name}`} width={2000} height={1414} /> : <span className="lk-spin" />}
      <div>
        <a className="lk-btn is-big" href={src || undefined} download={`Lernvo-AI-Python-Certificate-${cert.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")}.png`}>{w.download}</a>
        <button className="lk-btn is-big is-soft" onClick={() => window.print()}>{w.print}</button>
      </div>
      {onEdit && <button className="lk-text" onClick={onEdit}>{w.edit}</button>}
    </section>
  );
}

/** The certificate is not given yet: Lernvo AI is checking it, or said no. */
function Waiting({ cert, lang, onEdit }: { cert: Given; lang: Lang; onEdit?: () => void }) {
  const w = WORDS[lang];
  const wait = cert.status === "waiting";
  return (
    <section className="lk-card lk-gate">
      <h2>{wait ? w.waitT : w.noT}</h2>
      <p>{wait ? w.waitP : cert.status === "cancelled" ? w.goneP : w.noP}</p>
      {cert.note && <p><b>{cert.note}</b></p>}
      <p>{cert.name}, {w.score}: {cert.score} / {CHAPTERS}</p>
      {onEdit && <button className="lk-btn is-big is-soft" onClick={onEdit}>{wait ? w.edit : w.askAgain}</button>}
    </section>
  );
}
