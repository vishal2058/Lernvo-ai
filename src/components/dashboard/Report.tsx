"use client";

import Link from "next/link";
import { useState } from "react";
import { useSite } from "@/components/site/SiteData";
import { statusText, type Course } from "@/lib/courses";
import { chapterCount, COURSE_IDS, isLessonCourse, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { PYTHON_TOPICS, QUESTIONS, TOPICS } from "@/lib/pythonQuiz";
import { courseHref } from "@/lib/python-course/info";
import { chaptersDone, coursePercent, dayKey, GOALS, levelOf, streakOf, sumOf, todayOf, weekOf, XP, type StudyApi } from "@/lib/study";
import { PATH, PREFIX } from "./data";
import { Icon, type IconName } from "./icons";
import type { ChapterInfo } from "./nextStep";
import { Bar, clock, Panel, percent, plural, Ring, Switch } from "./parts";
import { ASSIGNMENTS, assignId } from "./homework";

type Span = "month" | "all";

/** How much of the course is finished, and what was done this month. */
export function Performance({ study, course }: { study: StudyApi; course: CourseId }) {
  const [span, setSpan] = useState<Span>("month");
  const month = dayKey().slice(0, 7);
  const inSpan = (day?: string) => span === "all" || !!day?.startsWith(month);
  const lessons = COURSE_IDS.flatMap((id) => LESSONS[id].slugs).map((s) => study.lessons[s]);
  const { q, minutes } = sumOf(study.log, inSpan);
  const value = coursePercent(study.lessons, course);
  const rows: { icon: IconName; tone: string; label: string; value: string | number }[] = [
    { icon: "check", tone: "green", label: "Chapters done", value: lessons.filter((l) => l?.done && inSpan(l.at)).length },
    { icon: "quiz", tone: "blue", label: "Questions right", value: q },
    { icon: "clock", tone: "violet", label: "Study time", value: clock(minutes) },
    { icon: "target", tone: "red", label: "Pending", value: chapterCount(course) - chaptersDone(study.lessons, course) },
  ];
  return (
    <Panel title="Performance overview" pic="report" className="sd-perf" action={<Switch label="Time" options={[["month", "This month"], ["all", "All time"]]} value={span} onChange={setSpan} />}>
      <div>
        <Ring big value={value} label={`${LESSONS[course].name} completed`}><span><b>{value}%</b><small>{LESSONS[course].name}</small></span></Ring>
        <dl>
          {rows.map((r) => <div key={r.label} className={`is-${r.tone}`}><dt><i><Icon name={r.icon} /></i>{r.label}</dt><dd>{r.value}</dd></div>)}
        </dl>
      </div>
    </Panel>
  );
}

/** The last seven days as bars, one measure at a time, with the daily goal as a line. */
function Activity({ study }: { study: StudyApi }) {
  const [show, setShow] = useState<"q" | "time">("q");
  const goal = show === "q" ? GOALS.q : GOALS.focus;
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    const sum = sumOf(study.log, (k) => k === dayKey(d));
    return { label: d.toLocaleDateString("en-IN", { weekday: "short" }), value: show === "q" ? sum.q : sum.minutes, today: i === 6 };
  });
  const most = Math.max(goal * 1.25, ...days.map((d) => d.value));
  const total = days.reduce((n, d) => n + d.value, 0);
  return (
    <Panel title="Last 7 days" className={`sd-activity ${show === "q" ? "is-blue" : "is-violet"}`} action={<Switch label="Show" options={[["q", "Questions"], ["time", "Time"]]} value={show} onChange={setShow} />}>
      <p className="sd-total"><b>{show === "q" ? total : clock(total)}</b> {show === "q" ? "questions answered right" : "of study"}</p>
      <div className="sd-chart">
        <span className="sd-goal-line" style={{ bottom: `${(goal / most) * 100}%` }}><small>Goal {goal}</small></span>
        <ul>
          {days.map((d, i) => (
            <li key={i} className={d.today ? "is-today" : ""} title={`${d.label}: ${plural(d.value, show === "q" ? "question" : "minute")}`}>
              <span style={{ height: `${(d.value / most) * 100}%` }}><b>{d.value || ""}</b></span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="sd-days">{days.map((d, i) => <li key={i} className={d.today ? "is-today" : ""}>{d.today ? "Today" : d.label}</li>)}</ul>
    </Panel>
  );
}

/** Today's three goals, each with its own ring. */
function Today({ study }: { study: StudyApi }) {
  const now = todayOf(study.log);
  const goals: { icon: IconName; tone: string; label: string; now: number; goal: number; left: (n: number) => string }[] = [
    { icon: "quiz", tone: "blue", label: "Questions", now: now.q, goal: GOALS.q, left: (n) => `${n} more ${n === 1 ? "question" : "questions"} to reach today's goal.` },
    { icon: "clock", tone: "violet", label: "Minutes", now: now.focus + (now.learn ?? 0), goal: GOALS.focus, left: (n) => `${plural(n, "minute")} of study to go for today.` },
    { icon: "clipcheck", tone: "green", label: "Tasks", now: now.tasks, goal: GOALS.tasks, left: () => "Finish one task to close the day." },
  ];
  const open = goals.find((g) => g.now < g.goal);
  return (
    <Panel title="Today's goals" className="sd-today" action={<span className="sd-side">{goals.filter((g) => g.now >= g.goal).length} of 3 done</span>}>
      <ul className="sd-goals">
        {goals.map((g) => (
          <li key={g.label} className={`is-${g.tone}`}>
            <Ring value={percent(g.now, g.goal)} label={g.label}><Icon name={g.now >= g.goal ? "check" : g.icon} /></Ring>
            <b>{g.now}<small>/{g.goal}</small></b>
            <span>{g.label}</span>
          </li>
        ))}
      </ul>
      <p className="sd-push">{open ? open.left(open.goal - open.now) : "All goals done. Great work today."}</p>
    </Panel>
  );
}

/** The road from Python to machine learning and beyond, with the learner's place on it. */
export function Path({ study }: { study: StudyApi }) {
  const { courseById } = useSite();
  const steps = PATH.map(courseById).filter((c): c is Course => !!c);
  const values = steps.map((c) => (isLessonCourse(c.id) ? coursePercent(study.lessons, c.id) : 0));
  const here = values.findIndex((v) => v < 100);
  return (
    <Panel title="Your path" className="sd-path" action={<span className="sd-side">Python to AI, step by step</span>}>
      <ol>
        {steps.map((c, i) => (
          <li key={c.id} className={values[i] === 100 ? "is-done" : i === here ? "is-here" : ""}>
            <Link href={`/courses/${c.id}`}>
              <i>{values[i] === 100 ? <Icon name="check" /> : i + 1}</i>
              <span>
                <b>{c.name}</b>
                {c.status === "open" ? <Bar value={values[i]} label={c.name} /> : <small>{statusText(c)}</small>}
              </span>
              <strong>{i === here ? "You are here" : c.status === "open" ? `${values[i]}%` : ""}</strong>
            </Link>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/** What has been learned, how long it took, and where the path goes. */
export default function Report({ study, course, chapters }: { study: StudyApi; course: CourseId; chapters: Record<CourseId, ChapterInfo[]> }) {
  const [all, setAll] = useState(false);
  const { level, into } = levelOf(study.xp);
  const days = new Set(Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return dayKey(d); }));
  const learned = COURSE_IDS.flatMap((id) => chapters[id].map((c, i) => ({ ...c, n: i + 1, id })).filter((c) => study.lessons[c.slug]?.done)).reverse();
  const times: [string, number][] = [
    ["Today", sumOf(study.log, (k) => k === dayKey()).minutes],
    ["Last 7 days", sumOf(study.log, (k) => days.has(k)).minutes],
    ["This month", sumOf(study.log, (k) => k.startsWith(dayKey().slice(0, 7))).minutes],
    ["All time", sumOf(study.log).minutes],
  ];
  return (
    <div className="sd-cols">
      <Performance study={study} course={course} />
      <Panel title="Study time" className="sd-time">
        <dl>{times.map(([label, m]) => <div key={label}><dt>{label}</dt><dd>{clock(m)}</dd></div>)}</dl>
        <p className="sd-hint">Counts time on your lessons and in the focus timer.</p>
      </Panel>
      <Path study={study} />
      <Panel title="What you have learned" className="sd-learned" action={<span className="sd-side">{plural(learned.length, "chapter")}</span>}>
        {learned.length ? (
          <>
            <ul className="sd-rows">
              {learned.slice(0, all ? undefined : 4).map((c) => (
                <li key={c.slug}>
                  <Link href={courseHref("en", c.slug, c.id)}>
                    <i className="sd-num is-done"><Icon name="check" /></i>
                    <span><b>{c.title.split(":")[0]}</b><small>{LESSONS[c.id].name}, chapter {c.n}</small></span>
                    {study.lessons[c.slug]?.best !== undefined && <strong>{study.lessons[c.slug].best}/10</strong>}
                  </Link>
                </li>
              ))}
            </ul>
            {learned.length > 4 && <button className="sd-ghost sd-full" onClick={() => setAll(!all)}>{all ? "Show less" : `Show all ${learned.length}`}</button>}
          </>
        ) : (
          <p>Finish your first chapter and it will show here.</p>
        )}
      </Panel>
      <Today study={study} />
      <Activity study={study} />
      <Panel title="Skills" className="sd-skills">
        <ul>
          {TOPICS.map((t) => {
            const pool = QUESTIONS.filter((x) => x.topic === t);
            const n = pool.filter((x) => study.solved.includes(x.id)).length;
            return <li key={t}><span>{PYTHON_TOPICS.includes(t) ? `Python ${t.toLowerCase()}` : t}</span><b>{n}/{pool.length}</b><Bar value={percent(n, pool.length)} label={t} /></li>;
          })}
        </ul>
      </Panel>
      <Panel title={`Level ${level}`} className="sd-level">
        <Bar value={into} label="XP to the next level" />
        <p>{XP.perLevel - into} XP to level {level + 1}. A right answer gives {XP.question} XP, an assignment {XP.work}, a chapter {XP.chapter}.</p>
        <dl>
          <div><dd>{streakOf(study.log)}</dd><dt>Day streak</dt></div>
          <div><dd>{weekOf(study.log).filter((d) => d.done).length}/7</dd><dt>Days this week</dt></div>
          <div><dd>{ASSIGNMENTS.filter((a) => study.work.includes(assignId(a))).length}</dd><dt>Assignments</dt></div>
        </dl>
        <a href={`${PREFIX}certificates`} className="sd-ghost sd-full">See my certificates</a>
      </Panel>
    </div>
  );
}
