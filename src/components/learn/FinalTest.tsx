"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { chapterCount, LESSONS, type CourseId } from "@/lib/lesson-courses";
import type { Lang, Mcq } from "@/lib/python-course";
import { courseHref } from "@/lib/python-course/info";
import { certOf, examOf, type Certificate } from "@/lib/study";
import { certificateId, drawCertificate } from "./certificate";
import type { Item } from "./ChapterList";
import Quiz from "./Quiz";
import { useLearner } from "./useLearner";
import { wordsOf } from "./words";

type Given = Certificate & { status: "waiting" | "approved" | "rejected" | "cancelled"; note: string };

/** The last step: one question from each chapter, then a certificate with the learner's name. */
export default function FinalTest({ items, lang, course }: { items: Item[]; lang: Lang; course: CourseId }) {
  const PASS = LESSONS[course].pass;
  const w = wordsOf(lang, course);
  const { user, loading, study } = useLearner();
  const exam = examOf(study, course);
  const made = certOf(study, course);
  const [paper, setPaper] = useState<Mcq[] | null>(null);
  const [result, setResult] = useState<{ score: number; wrong: number[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [rename, setRename] = useState(false);
  const [server, setServer] = useState<Given | null | undefined>(undefined);
  useEffect(() => {
    if (!user) return;
    let on = true;
    user.getIdToken().then((t) => fetch(`/api/certificate?course=${course}`, { headers: { Authorization: `Bearer ${t}` } })).then((r) => r.json()).then((r) => on && setServer(r.certificate ?? null)).catch(() => on && setServer(null));
    return () => {
      on = false;
    };
  }, [user, course]);
  /** Asks for the certificate. null: this website has no private storage yet. */
  const ask = async (name: string, score: number): Promise<Given | null | "error"> => {
    try {
      const r = await fetch("/api/certificate", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${await user!.getIdToken()}` }, body: JSON.stringify({ course, name, score }) });
      const j = await r.json();
      return j.off ? null : (j.certificate ?? "error");
    } catch {
      return "error";
    }
  };
  const left = items.filter((c) => !study.lessons[c.slug]?.done);

  const start = async () => {
    try {
      const all = (await (await fetch(`/course/${course}/final.${lang}.json`)).json()) as Mcq[][];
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
        <Link className="lk-btn is-big" href={`/login?next=${encodeURIComponent(courseHref(lang, "certificate", course))}`}>{w.gateL}</Link>
        <Link className="lk-text" href={courseHref(lang, "", course)}>{w.all}</Link>
      </section>
    );
  // The admin decides about certificates. Until the private storage answers "off", its word counts.
  if (server === undefined) return <section className="lk-card lk-gate"><span className="lk-spin" /></section>;
  if (server && !rename)
    return server.status === "approved" ? <Show cert={server} lang={lang} course={course} /> : <Waiting cert={server} lang={lang} course={course} onEdit={server.status === "cancelled" ? undefined : () => setRename(true)} />;
  if (server === null && made && !rename) return <Show cert={made} lang={lang} course={course} onEdit={() => setRename(true)} />;
  if (exam >= PASS && !paper && (server === null || rename))
    return <Name lang={lang} course={course} start={(server?.name || made?.name) ?? user.displayName ?? ""} score={exam} onSave={async (name) => {
      const c = await ask(name, exam);
      if (c === "error") return false;
      if (c) setServer(c);
      // No private storage yet: the certificate is made on this device, as before.
      else study.saveCertificate({ name, score: exam, date: made?.date ?? new Date().toISOString(), id: certificateId(user.uid, course) }, course);
      setRename(false);
      return true;
    }} />;
  if (left.length)
    return (
      <section className="lk-card">
        <h2>{w.finalLock}</h2>
        <p>{w.finalLockP}</p>
        <ul className="lk-left">{left.map((c) => <li key={c.slug}><Link href={courseHref(lang, c.slug, course)}>{c.n}. {c.title}</Link></li>)}</ul>
      </section>
    );
  if (paper && !result)
    return (
      <section className="lk-card">
        <Quiz questions={paper} lang={lang} test onDone={(score, wrong) => {
          setResult({ score, wrong });
          study.finishExam(score, course);
          if (score >= PASS) setPaper(null);
        }} />
      </section>
    );
  return (
    <section className="lk-card lk-gate">
      {result ? (
        <>
          <h2>{w.failed}</h2>
          <p><b>{w.score}: {result.score} / {chapterCount(course)}.</b> {w.failedP}</p>
          <ul className="lk-left">{result.wrong.map((i) => <li key={i}><Link href={courseHref(lang, items[i].slug, course)}>{items[i].n}. {items[i].title}</Link></li>)}</ul>
        </>
      ) : <p>{w.finalP}</p>}
      {failed && <p role="alert">{w.offline}</p>}
      <button className="lk-btn is-big" onClick={start}>{result ? w.tryTest : w.finalGo}</button>
    </section>
  );
}

function Name({ lang, course, start, score, onSave }: { lang: Lang; course: CourseId; start: string; score: number; onSave: (name: string) => Promise<boolean> }) {
  const w = wordsOf(lang, course);
  const [name, setName] = useState(start);
  const [state, setState] = useState<"" | "busy" | "error">("");
  return (
    <form className="lk-card lk-gate" onSubmit={async (e) => { e.preventDefault(); if (name.trim().length < 2) return; setState("busy"); if (!(await onSave(name.trim().replace(/\s+/g, " ")))) setState("error"); }}>
      <h2>{w.passed}</h2>
      <p><b>{w.score}: {score} / {chapterCount(course)}</b></p>
      <label>{w.nameT}<input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} required autoComplete="name" /></label>
      <p>{w.nameP}</p>
      {state === "error" && <p role="alert">{w.offline}</p>}
      <button className="lk-btn is-big" disabled={state === "busy"}>{w.nameB}</button>
    </form>
  );
}

function Show({ cert, lang, course, onEdit }: { cert: Certificate; lang: Lang; course: CourseId; onEdit?: () => void }) {
  const w = wordsOf(lang, course);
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
      {src ? <img src={src} alt={`Lernvo AI ${LESSONS[course].name} certificate for ${cert.name}`} width={2000} height={1414} /> : <span className="lk-spin" />}
      <div>
        <a className="lk-btn is-big" href={src || undefined} download={`Lernvo-AI-${LESSONS[course].name.replace(" ", "-")}-Certificate-${cert.name.replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")}.png`}>{w.download}</a>
        <button className="lk-btn is-big is-soft" onClick={() => window.print()}>{w.print}</button>
      </div>
      {onEdit && <button className="lk-text" onClick={onEdit}>{w.edit}</button>}
    </section>
  );
}

/** The certificate is not given yet: Lernvo AI is checking it, or said no. */
function Waiting({ cert, lang, course, onEdit }: { cert: Given; lang: Lang; course: CourseId; onEdit?: () => void }) {
  const w = wordsOf(lang, course);
  const wait = cert.status === "waiting";
  return (
    <section className="lk-card lk-gate">
      <h2>{wait ? w.waitT : w.noT}</h2>
      <p>{wait ? w.waitP : cert.status === "cancelled" ? w.goneP : w.noP}</p>
      {cert.note && <p><b>{cert.note}</b></p>}
      <p>{cert.name}, {w.score}: {cert.score} / {chapterCount(course)}</p>
      {onEdit && <button className="lk-btn is-big is-soft" onClick={onEdit}>{wait ? w.edit : w.askAgain}</button>}
    </section>
  );
}
