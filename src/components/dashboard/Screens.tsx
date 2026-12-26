"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import Practice from "@/components/study/Practice";
import { useSite } from "@/components/site/SiteData";
import type { Site, Workshop } from "@/lib/content";
import { chapterCount, COURSE_IDS, LESSONS, type CourseId } from "@/lib/lesson-courses";
import { AI_TOPICS, PYTHON_TOPICS, QUESTIONS, type Topic } from "@/lib/pythonQuiz";
import { courseHref } from "@/lib/python-course/info";
import { certOf, chaptersDone, coursePercent, dayKey, examOf, type StudyApi } from "@/lib/study";
import { PREFIX } from "./data";
import { Icon } from "./icons";
import type { ChapterInfo } from "./nextStep";
import { Back, Bar, Intro, Panel, percent, Pic, Ring } from "./parts";

const ProPython = dynamic(() => import("./ProPython"), { ssr: false, loading: () => <p className="sd-hint">Loading questions…</p> });

export type Contact = Site["contact"];
export type Event = Pick<Workshop, "id" | "name" | "summary" | "topics" | "build" | "fit" | "date" | "venue">;

/* ---------- Practice: choose a section, then its questions ---------- */
const PRO_TOTAL = 200;
export function PracticeRoom({ study, sub, lobby }: { study: StudyApi; sub: string; lobby: ReactNode }) {
  const [topic, setTopic] = useState<Topic>();
  const base = `${PREFIX}practice`;
  const solved = (list: Topic[]) => QUESTIONS.filter((q) => list.includes(q.topic) && study.solved.includes(q.id)).length;
  const size = (list: Topic[]) => QUESTIONS.filter((q) => list.includes(q.topic)).length;
  const pro = study.work.filter((w) => w.startsWith("pro:")).length;
  const rooms = [
    { id: "python", pic: "practice", name: "Python Practice", line: "Quick questions. Tap the right answer.", done: solved(PYTHON_TOPICS), of: size(PYTHON_TOPICS), topics: PYTHON_TOPICS },
    { id: "pro", pic: "projects", name: "Professional Python", line: "Write real code, from easy to expert.", done: pro, of: PRO_TOTAL, topics: null },
    { id: "ai", pic: "report", name: "AI, ML and Data", line: "AI basics, machine learning, agents, Power BI and quantum.", done: solved(AI_TOPICS), of: size(AI_TOPICS), topics: AI_TOPICS },
  ];
  const room = rooms.find((r) => r.id === sub);
  if (!room)
    return (
      <>
        <ul className="sd-rooms">
          {rooms.map((r) => (
            <li key={r.id}>
              <a href={`${base}/${r.id}`} className="sd-glass sd-room-card">
                <Pic name={r.pic} size={84} />
                <span><b>{r.name}</b><small>{r.line}</small><Bar value={percent(r.done, r.of)} label={r.name} /><em>{r.done} of {r.of} solved</em></span>
                <i><Icon name="right" /></i>
              </a>
            </li>
          ))}
        </ul>
        {lobby}
      </>
    );
  const shown = topic && room.topics?.includes(topic) ? topic : undefined;
  return (
    <>
      <Back href={base}>All practice</Back>
      <Panel title={room.name} pic={room.pic} className="sd-narrow" action={<span className="sd-side">{room.done} of {room.of} solved</span>}>
        {room.topics ? (
          <>
            <div className="sd-chips" role="group" aria-label="Topic">
              <button aria-pressed={!shown} onClick={() => setTopic(undefined)}>All</button>
              {room.topics.map((t) => <button key={t} aria-pressed={shown === t} onClick={() => setTopic(t)}>{t}</button>)}
            </div>
            <Practice key={shown ?? room.id} study={study} topics={shown ? [shown] : room.topics} />
          </>
        ) : (
          <ProPython study={study} />
        )}
      </Panel>
    </>
  );
}

/* ---------- Tests: ten questions after each chapter, and the final test ---------- */
export function Tests({ study, course, chapters }: { study: StudyApi; course: CourseId; chapters: ChapterInfo[] }) {
  const info = LESSONS[course];
  const best = info.slugs.flatMap((s) => (study.lessons[s]?.done ? [study.lessons[s].best ?? 0] : []));
  const avg = best.length ? Math.round((best.reduce((a, b) => a + b, 0) / best.length) * 10) : 0;
  const total = chapterCount(course);
  const next = chapters.findIndex((c) => !study.lessons[c.slug]?.done);
  const exam = examOf(study, course);
  return (
    <>
      <div className="sd-glass sd-panel sd-perf">
        <header>
          <h2><Pic name="tests" size={30} />Test scores</h2>
          <CoursePick study={study} course={course} />
        </header>
        <div>
          <Ring big value={avg} label="Average score"><span><b>{avg}%</b><small>Avg. score</small></span></Ring>
          <dl>
            <div className="is-blue"><dt><i><Icon name="clipboard" /></i>All tests</dt><dd>{total + 1}</dd></div>
            <div className="is-green"><dt><i><Icon name="check" /></i>Completed</dt><dd>{best.length + (exam >= info.pass ? 1 : 0)}</dd></div>
            <div className="is-red"><dt><i><Icon name="clock" /></i>Pending</dt><dd>{total + 1 - best.length - (exam >= info.pass ? 1 : 0)}</dd></div>
          </dl>
        </div>
      </div>
      <ol className="sd-cards">
        {chapters.map((c, i) => {
          const l = study.lessons[c.slug];
          return (
            <li key={c.slug}>
              <Link href={`${courseHref("en", c.slug, course)}#quiz`} className={`sd-glass sd-row ${i === next ? "is-now" : ""}`}>
                <i className={`sd-num ${l?.done ? "is-done" : ""}`}>{l?.done ? <Icon name="check" /> : i + 1}</i>
                <span><b>{c.title.split(":")[0]}</b><small>10 questions</small></span>
                {l?.done ? <strong>{l.best ?? 0}/10</strong> : i === next ? <strong>Start</strong> : <Icon name="right" />}
              </Link>
            </li>
          );
        })}
        <li>
          <Link href={courseHref("en", "certificate", course)} className={`sd-glass sd-row ${next < 0 && exam < info.pass ? "is-now" : ""}`}>
            <Pic name="certificates" size={42} />
            <span><b>Final test</b><small>{exam >= info.pass ? "Passed" : next < 0 ? `${total} questions. You need ${info.pass}.` : "Opens after all chapters"}</small></span>
            {exam > 0 ? <strong>{exam}/{total}</strong> : <Icon name="right" />}
          </Link>
        </li>
      </ol>
    </>
  );
}

export const CoursePick = ({ study, course }: { study: StudyApi; course: CourseId }) => (
  <div className="sd-switch" role="group" aria-label="Course">
    {COURSE_IDS.map((id) => <button key={id} aria-pressed={id === course} onClick={() => study.openCourse(id)}>{LESSONS[id].name}</button>)}
  </div>
);

export function Certificates({ study }: { study: StudyApi }) {
  return (
    <>
      <Intro pic="certificates" title="Your certificates" text="Finish every chapter, pass the final test, and share it on LinkedIn." />
      <div className="sd-pair">
        {COURSE_IDS.map((id) => {
          const cert = certOf(study, id);
          const value = coursePercent(study.lessons, id);
          return (
            <section key={id} className="sd-glass sd-panel sd-cert">
              <div className={`sd-paper ${cert ? "" : "is-locked"}`} aria-hidden="true">
                <b>Lernvo AI</b><span>Certificate of Completion</span><strong>{cert?.name ?? "Your name here"}</strong><small>{LESSONS[id].name}</small>
              </div>
              <p><b>{LESSONS[id].name}</b><span>{chaptersDone(study.lessons, id)} of {chapterCount(id)} chapters</span></p>
              <Bar value={value} label={LESSONS[id].name} />
              <Link href={courseHref("en", cert || value === 100 ? "certificate" : "", id)} className="sd-primary sd-full">{cert ? "Open my certificate" : value === 100 ? "Take the final test" : "Continue the course"}</Link>
            </section>
          );
        })}
      </div>
    </>
  );
}

/* ---------- Workshops and community ---------- */
const mail = (to: string, subject: string, body: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
const joinMail = (e: Event, contact: Contact, name: string) =>
  mail(contact.email, `I want to join: ${e.name} workshop`, `Hello Lernvo AI,\n\nI want to join the ${e.name} workshop.\n\nMy name: ${name}\nMy college:\nMy phone number:\n\nThank you.`);

/** Dated workshops first, in order. A date that has passed is not shown. */
export function upcoming(events: Event[]) {
  const today = dayKey();
  return events.map((e) => (e.date && e.date >= today ? e : { ...e, date: "" })).sort((a, b) => (a.date || "9").localeCompare(b.date || "9"));
}

export function EventRow({ e, contact, name }: { e: Event; contact: Contact; name: string }) {
  const d = e.date ? new Date(`${e.date}T00:00:00`) : null;
  return (
    <li className="sd-event">
      <span className="sd-date">{d ? <><b>{d.getDate()}</b>{d.toLocaleDateString("en-IN", { month: "short" })}</> : <><b><Icon name="bell" /></b>Soon</>}</span>
      <div>
        <Link href={`/workshops/${e.id}`}><b>{e.name}</b><small>{e.venue || (d ? "In your college" : "Date will be announced")}</small></Link>
        <a href={joinMail(e, contact, name)} className="sd-join">Join</a>
      </div>
    </li>
  );
}

export function Workshops({ events, contact, name }: { events: Event[]; contact: Contact; name: string }) {
  return (
    <>
      <Intro pic="workshops" title="Workshops you can join" text="Live, hands-on, and taught inside colleges. You finish with a working project." />
      <div className="sd-pair">
        {upcoming(events).map((e) => (
          <section key={e.id} className="sd-glass sd-panel sd-work">
            <ul><EventRow e={e} contact={contact} name={name} /></ul>
            <p>{e.summary}</p>
            <p><b>You will build:</b> {e.build}</p>
            <p><b>Best for:</b> {e.fit}</p>
          </section>
        ))}
      </div>
      <section className="sd-glass sd-panel sd-cta">
        <h2>Bring a workshop to your college</h2>
        <p>Tell your teacher or placement cell. We plan the topic and the dates with them.</p>
        <Link href="/#colleges" className="sd-primary">Request a workshop</Link>
      </section>
    </>
  );
}

export function Community({ study, contact, name, course }: { study: StudyApi; contact: Contact; name: string; course: CourseId }) {
  const [said, setSaid] = useState("");
  const text = `I have finished ${coursePercent(study.lessons, course)}% of the free ${LESSONS[course].name} course on Lernvo AI. Learn with me: https://www.lernvoai.com`;
  const share = async () => {
    try {
      if (navigator.share) return await navigator.share({ title: "Lernvo AI", text });
      await navigator.clipboard.writeText(text);
      setSaid("Copied. Paste it in any chat.");
    } catch {
      /* closed without sharing */
    }
  };
  const digits = contact.whatsapp.replace(/\D/g, "");
  const links = [
    ["WhatsApp", digits && `https://wa.me/${digits}`],
    ["LinkedIn", contact.linkedin],
    ["Instagram", contact.instagram],
    ["YouTube", contact.youtube],
  ].filter(([, href]) => href);
  return (
    <>
      <Intro pic="community" title="Learn together" text="Bring a friend, ask your doubts, and meet us at a workshop." />
      <ul className="sd-cards">
        <li><button className="sd-glass sd-row" onClick={share}><Pic name="report" size={48} /><span><b>Share my progress</b><small role="status">{said || "Invite a friend to learn with you"}</small></span><Icon name="right" /></button></li>
        <li><a className="sd-glass sd-row" href={mail(contact.email, "A doubt from the dashboard", `Hello Lernvo AI,\n\nMy doubt:\n\n${name}`)}><Pic name="assignments" size={48} /><span><b>Ask a doubt</b><small>Write to {contact.email}</small></span><Icon name="right" /></a></li>
        <li><a className="sd-glass sd-row" href={`${PREFIX}workshops`}><Pic name="workshops" size={48} /><span><b>Join a workshop</b><small>Meet other students and build together</small></span><Icon name="right" /></a></li>
        {links.map(([label, href]) => <li key={label}><a className="sd-glass sd-row" href={href} target="_blank" rel="noopener noreferrer"><Pic name="community" size={48} /><span><b>{label}</b><small>Follow Lernvo AI</small></span><Icon name="right" /></a></li>)}
      </ul>
    </>
  );
}

/* ---------- Hackers Lobby ---------- */
export function LobbyCard({ cleared }: { cleared: number }) {
  const { isOpen } = useSite();
  if (!isOpen("/play")) return null;
  return (
    <section className="sd-lobby" aria-labelledby="lobby-title">
      <div>
        <h2 id="lobby-title">Hackers <b>Lobby</b></h2>
        <p>Python opens every gate. Solve the code and escape 100 levels before the zombies reach you.</p>
        <span className="sd-type" aria-hidden="true">&gt;&gt;&gt; <i>open_gate(level={Math.min(100, cleared + 1)})</i></span>
        <div className="sd-cells"><Bar value={cleared} label="Levels cleared" /><small>{cleared} of 100 levels cleared</small></div>
        <nav>
          <Link href="/play/hackers" className="sd-enter"><Icon name="play" /> {cleared ? "Continue the escape" : "Enter the lobby"}</Link>
          {/* A full page load, so the phone sees the lobby as its own app. */}
          <a href="/play/hackers?install" className="sd-install"><Icon name="download" /> Install app</a>
        </nav>
      </div>
    </section>
  );
}
