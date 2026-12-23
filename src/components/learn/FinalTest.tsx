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

/** The last step: 21 questions, then a certificate with the learner's name. */
export default function FinalTest({ items, lang }: { items: Item[]; lang: Lang }) {
  const w = WORDS[lang];
  const { user, loading, study } = useLearner();
  const [paper, setPaper] = useState<Mcq[] | null>(null);
  const [result, setResult] = useState<{ score: number; wrong: number[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [rename, setRename] = useState(false);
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
  if (study.cert && !rename) return <Show cert={study.cert} lang={lang} onEdit={() => setRename(true)} />;
  if (study.exam >= PASS && !paper)
    return <Name lang={lang} start={study.cert?.name ?? user.displayName ?? ""} score={study.exam} onSave={(name) => {
      study.saveCertificate({ name, score: study.exam, date: study.cert?.date ?? new Date().toISOString(), id: certificateId(user.uid) });
      setRename(false);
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

function Name({ lang, start, score, onSave }: { lang: Lang; start: string; score: number; onSave: (name: string) => void }) {
  const w = WORDS[lang];
  const [name, setName] = useState(start);
  return (
    <form className="lk-card lk-gate" onSubmit={(e) => { e.preventDefault(); if (name.trim()) onSave(name.trim().replace(/\s+/g, " ")); }}>
      <h2>{w.passed}</h2>
      <p><b>{w.score}: {score} / {CHAPTERS}</b></p>
      <label>{w.nameT}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" /></label>
      <p>{w.nameP}</p>
      <button className="lk-btn is-big">{w.nameB}</button>
    </form>
  );
}

function Show({ cert, lang, onEdit }: { cert: Certificate; lang: Lang; onEdit: () => void }) {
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
      <button className="lk-text" onClick={onEdit}>{w.edit}</button>
    </section>
  );
}
