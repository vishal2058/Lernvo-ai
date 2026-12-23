"use client";

import Link from "next/link";
import type { Lang } from "@/lib/python-course";
import { CHAPTERS, courseHref, FREE_CHAPTERS } from "@/lib/python-course/info";
import { chaptersDone, lessonPercent } from "@/lib/study";
import { useLearner } from "./useLearner";
import { WORDS } from "./words";

export type Item = { n: number; slug: string; title: string; goal?: string };
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.500v10h-13V10zm2 0h6V8a3 3 0 0 0-6 0z" fill="currentColor" /></svg>;

export function CourseBar({ lang }: { lang: Lang }) {
  const { study } = useLearner();
  const w = WORDS[lang];
  const done = chaptersDone(study.lessons);
  const all = Object.values(study.lessons).reduce((n, l) => n + lessonPercent(l), 0);
  const pct = Math.min(100, Math.round(all / CHAPTERS));
  return (
    <div className="lk-course">
      <div><b>{w.progress}</b><span>{done} / {CHAPTERS} {w.chaptersDone}</span><strong>{pct}%</strong></div>
      <div className="lk-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={w.progress}><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

/** Every chapter with its own progress. `current` marks the open one in the side menu. */
export default function ChapterList({ items, lang, current, wide = false }: { items: Item[]; lang: Lang; current?: string; wide?: boolean }) {
  const { user, study } = useLearner();
  const w = WORDS[lang];
  return (
    <ol className={wide ? "lk-list is-wide" : "lk-list"}>
      {items.map((c) => {
        const p = lessonPercent(study.lessons[c.slug]);
        const locked = c.n > FREE_CHAPTERS && !user;
        return (
          <li key={c.slug} className={`${p === 100 ? "is-done" : ""} ${c.slug === current ? "is-now" : ""}`}>
            <Link href={courseHref(lang, c.slug)} aria-current={c.slug === current ? "page" : undefined}>
              <i style={{ ["--p" as string]: `${p * 3.6}deg` }}><span>{p === 100 ? <Tick /> : c.n}</span></i>
              <span className="lk-list-text"><b>{c.title}</b>{wide && <small>{c.goal}</small>}</span>
              {locked ? <em className="is-lock"><Lock />{wide && w.locked}</em> : wide && c.n <= FREE_CHAPTERS && p < 100 ? <em>{w.free}</em> : null}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Opens the first unfinished chapter. */
export function StartButton({ items, lang }: { items: Item[]; lang: Lang }) {
  const { study } = useLearner();
  const w = WORDS[lang];
  const next = items.find((c) => !study.lessons[c.slug]?.done);
  const started = Object.keys(study.lessons).length > 0;
  if (!next) return <Link className="lk-btn is-big" href={courseHref(lang, "certificate")}>{w.toFinal}</Link>;
  return <Link className="lk-btn is-big" href={courseHref(lang, next.slug)}>{started ? `${w.go} ${next.n}` : w.start}</Link>;
}
