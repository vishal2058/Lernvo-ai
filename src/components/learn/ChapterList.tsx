"use client";

import Link from "next/link";
import { chapterCount, LESSONS, type CourseId } from "@/lib/lesson-courses";
import type { Lang } from "@/lib/python-course";
import { courseHref, FREE_CHAPTERS } from "@/lib/python-course/info";
import { chaptersDone, coursePercent, lessonPercent } from "@/lib/study";
import { useLearner } from "./useLearner";
import { wordsOf } from "./words";

export type Item = { n: number; slug: string; title: string; goal?: string };
const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="3.200" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Lock = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h1.500v10h-13V10zm2 0h6V8a3 3 0 0 0-6 0z" fill="currentColor" /></svg>;

export function CourseBar({ lang, course }: { lang: Lang; course: CourseId }) {
  const { study } = useLearner();
  const w = wordsOf(lang, course);
  const done = chaptersDone(study.lessons, course);
  const pct = coursePercent(study.lessons, course);
  return (
    <div className="lk-course">
      <div><b>{w.progress}</b><span>{done} / {chapterCount(course)} {w.chaptersDone}</span><strong>{pct}%</strong></div>
      <div className="lk-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={w.progress}><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

/** Every chapter with its own progress. `current` marks the open one in the side menu. */
export default function ChapterList({ items, lang, course, current, wide = false }: { items: Item[]; lang: Lang; course: CourseId; current?: string; wide?: boolean }) {
  const { user, study } = useLearner();
  const w = wordsOf(lang, course);
  return (
    <ol className={wide ? "lk-list is-wide" : "lk-list"}>
      {items.map((c) => {
        const p = lessonPercent(study.lessons[c.slug]);
        const locked = c.n > FREE_CHAPTERS && !user;
        return (
          <li key={c.slug} className={`${p === 100 ? "is-done" : ""} ${c.slug === current ? "is-now" : ""}`}>
            <Link href={courseHref(lang, c.slug, course)} aria-current={c.slug === current ? "page" : undefined}>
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
export function StartButton({ items, lang, course }: { items: Item[]; lang: Lang; course: CourseId }) {
  const { study } = useLearner();
  const w = wordsOf(lang, course);
  const next = items.find((c) => !study.lessons[c.slug]?.done);
  const started = LESSONS[course].slugs.some((s) => study.lessons[s]);
  if (!next) return <Link className="lk-btn is-big" href={courseHref(lang, "certificate", course)}>{w.toFinal}</Link>;
  return <Link className="lk-btn is-big" href={courseHref(lang, next.slug, course)}>{started ? `${w.go} ${next.n}` : w.start}</Link>;
}
