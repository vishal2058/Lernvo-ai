"use client";

import { useState } from "react";
import Sheet from "@/components/study/Sheet";
import { COURSES, COURSE_GROUPS, courseById, statusText, type Course } from "@/lib/courses";
import type { StudyApi } from "@/lib/study";
import "./catalog.css";

export function CourseMark({ course }: { course: Course }) {
  return (
    <span className="cc-mark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {course.icon ? <img src={`/courses/${course.icon}.svg`} alt="" loading="lazy" draggable={false} /> : <b>{course.short}</b>}
    </span>
  );
}

function Heart({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M12 20.5 4.2 12.8a4.9 4.9 0 0 1 7-6.9l.8.8.8-.8a4.9 4.9 0 0 1 7 6.9L12 20.5z" />
    </svg>
  );
}

export function SaveButton({ course, study }: { course: Course; study: StudyApi }) {
  const on = study.saved.includes(course.id);
  return (
    <button className={`cc-save ${on ? "is-on" : ""}`} aria-pressed={on} aria-label={`Save ${course.name}`} onClick={() => study.toggleSaved(course.id)}>
      <Heart on={on} />
    </button>
  );
}

/** What one course will teach. */
export function CourseSheet({ course, study, onClose, onPractice }: { course: Course; study: StudyApi; onClose: () => void; onPractice?: () => void }) {
  const on = study.saved.includes(course.id);
  return (
    <Sheet title={course.name} onClose={onClose} mark={<CourseMark course={course} />}>
      <p className="cc-line">
        <span className={`cc-status ${course.status === "first" ? "is-first" : ""}`}>{statusText(course)}</span>
        {course.level} · {course.group}
      </p>
      <h3 className="cc-h3">What you will learn</h3>
      <ol className="cc-topics">
        {course.topics.map((t) => <li key={t}>{t}</li>)}
      </ol>
      {course.status === "first" && onPractice && (
        <button className="st-primary" onClick={onPractice}>Practise Python now</button>
      )}
      <button className={course.status === "first" && onPractice ? "st-second" : "st-primary"} aria-pressed={on} onClick={() => study.toggleSaved(course.id)}>
        {on ? "Saved to your list" : "Save to my list"}
      </button>
    </Sheet>
  );
}

export default function CourseCatalog({ study, onPractice, short = false }: { study: StudyApi; onPractice?: () => void; short?: boolean }) {
  const [full, setFull] = useState(!short);
  const [group, setGroup] = useState(COURSE_GROUPS[0]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const q = query.trim().toLowerCase();
  const list = q
    ? COURSES.filter((c) => `${c.name} ${c.group} ${c.topics.join(" ")}`.toLowerCase().includes(q))
    : group === "Saved"
      ? COURSES.filter((c) => study.saved.includes(c.id))
      : group === "All"
        ? COURSES
        : COURSES.filter((c) => c.group === group);
  const current = open ? courseById(open) : undefined;

  return (
    <div className={`cc ${full ? "" : "is-short"}`}>
      <label className="cc-search">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></svg>
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Search ${COURSES.length} courses`} aria-label="Search courses" />
      </label>
      <div className="cc-chips" role="group" aria-label="Course type">
        {[...COURSE_GROUPS, "All", "Saved"].map((g) => (
          <button
            key={g}
            aria-pressed={!q && g === group}
            onClick={(e) => {
              setGroup(g);
              setQuery("");
              const chip = e.currentTarget;
              const row = chip.parentElement!;
              row.scrollTo({ left: chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2, behavior: "smooth" });
            }}
          >
            {g}
            {g === "Saved" && study.saved.length > 0 && <span>{study.saved.length}</span>}
          </button>
        ))}
      </div>
      <ul className="cc-grid" key={q ? "search" : group}>
        {list.map((c) => (
          <li key={c.id}>
            <button className="cc-card" onClick={() => setOpen(c.id)}>
              <CourseMark course={c} />
              <b>{c.name}</b>
              <span className={`cc-status ${c.status === "first" ? "is-first" : ""}`}>{statusText(c)}</span>
            </button>
            <SaveButton course={c} study={study} />
          </li>
        ))}
      </ul>
      {!full && list.length > 9 && (
        <button className="cc-more" onClick={() => setFull(true)}>Show all {list.length}</button>
      )}
      {!list.length && (
        <p className="cc-empty">{q ? `No course matches “${query.trim()}”.` : "Tap the heart on any course to keep it here."}</p>
      )}
      {current && (
        <CourseSheet
          course={current}
          study={study}
          onClose={() => setOpen(null)}
          onPractice={onPractice && (() => { setOpen(null); onPractice(); })}
        />
      )}
    </div>
  );
}
