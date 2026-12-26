"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CourseId } from "@/lib/lesson-courses";
import type { Chapter, Lang, Rest } from "@/lib/python-course";
import { courseHref, FREE_CHAPTERS, posterOf, SECTIONS, signupHref, videoOf } from "@/lib/python-course/info";
import { lessonPercent } from "@/lib/study";
import { CodeBox } from "./Code";
import Quiz from "./Quiz";
import TryIt from "./TryIt";
import { useLearner, useStudyClock } from "./useLearner";
import { wordsOf } from "./words";

const Tick = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;

type Near = { slug: string; title: string } | null;
/** One chapter: video, mind map, theory and ten questions. After the free chapters the second half opens with an account. */
export default function Lesson({ c, lang, course, seconds, prev, next }: { c: Chapter; lang: Lang; course: CourseId; /** length of the video */ seconds: number; prev: Near; next: Near }) {
  const w = wordsOf(lang, course);
  const { user, loading, study } = useLearner();
  useStudyClock(study.addLearn);
  const free = c.n <= FREE_CHAPTERS;
  const [rest, setRest] = useState<Rest | null>(free ? c : null);
  const [failed, setFailed] = useState(false);
  const mine = study.lessons[c.slug];
  const clear = mine?.clear ?? [];
  const pct = lessonPercent(mine);
  const here = courseHref(lang, c.slug, course);

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/course/${course}/${c.slug}.${lang}.json`);
      if (!r.ok) throw new Error(String(r.status));
      const data = (await r.json()) as Rest;
      setRest(data);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [c.slug, course, lang]);
  const uid = user?.uid;
  useEffect(() => {
    if (free || !uid) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the state changes only after the file arrives
    void load();
  }, [free, uid, load]);

  const open = free || (!!user && !!rest);
  const secs = open && rest ? rest.secs : c.secs;
  const steps = [
    { id: "watch", t: w.watch, on: !!mine?.video || !!mine?.done },
    { id: "learn", t: w.learn, on: clear.length >= SECTIONS || !!mine?.done },
    { id: "quiz", t: w.quiz, on: !!mine?.done },
  ];

  return (
    <>
      <div className="lk-steps">
        <ol>
          {steps.map((s, i) => (
            <li key={s.id} className={s.on ? "is-on" : ""}><a href={`#${s.id}`}><i>{s.on ? <Tick /> : i + 1}</i>{s.t}</a></li>
          ))}
        </ol>
        <div className="lk-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${w.chapter} ${c.n}`}><i style={{ width: `${pct}%` }} /></div>
        <b>{pct}%</b>
      </div>

      <section id="watch" className="lk-card lk-watch">
        <h2>{w.video}{mine?.video && <em><Tick />{w.watched}</em>}</h2>
        {free || user ? <Video c={c} lang={lang} course={course} seconds={seconds} onSeen={() => study.learn(c.slug, { video: true })} /> : (
          <Link className="lk-video is-locked" href={signupHref(here)} aria-label={w.gateB}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={posterOf(c.slug, lang, course)} alt="" width={1280} height={720} />
            <span>{w.gateB}</span>
          </Link>
        )}
        <details>
          <summary>{w.transcript}</summary>
          <p>{c.say.join(" ")}</p>
        </details>
      </section>

      <section id="learn" className="lk-two">
        <div className="lk-card"><h2>{w.why}</h2><p>{c.why}</p></div>
        <div className="lk-card is-like"><h2>{w.like}</h2><p>{c.like}</p></div>
      </section>

      {c.syntax && (
        <section className="lk-card">
          <h2>{w.syntax}</h2>
          <CodeBox code={c.syntax.line} />
          <dl className="lk-parts">
            {c.syntax.parts.map((p) => <div key={p.t}><dt>{p.t}</dt><dd>{p.d}</dd></div>)}
          </dl>
        </section>
      )}

      <section className="lk-card">
        <h2>{w.map}</h2>
        <div className="lk-map">
          <strong>{c.title.split(":")[0]}</strong>
          <ul>
            {c.map.map((b) => (
              <li key={b.t}><b>{b.t}</b><span>{b.items.map((i) => <i key={i}>{i}</i>)}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <h2 className="lk-h2">{w.steps}</h2>
      {secs.map((s, i) => (
        <section key={s.head} className="lk-card lk-sec">
          <h3><i>{i + 1}</i>{s.head}</h3>
          <p>{s.text}</p>
          {s.code && <CodeBox code={s.code} out={s.out} label={w.output} />}
          {s.ex && <p className="lk-ex"><b>{w.example}</b> {s.ex}</p>}
          {open && (
            <button className={`lk-clear ${clear.includes(i) ? "is-on" : ""}`} aria-pressed={clear.includes(i)} onClick={() => study.learn(c.slug, { clear: i })}>
              <i><Tick /></i>{clear.includes(i) ? w.cleared : w.clear}
            </button>
          )}
        </section>
      ))}

      {open && rest ? (
        <>
          <p className="lk-doubts"><b>{w.doubts}: {Math.min(SECTIONS, clear.length)} / {SECTIONS}</b></p>
          <section className="lk-card">
            <h2>{w.mistakes}</h2>
            {rest.mistakes.map((m) => (
              <div key={m.bad} className="lk-mistake">
                <div className="is-wrong"><b>{w.wrong}</b>{c.syntax ? <CodeBox code={m.bad} /> : <p>{m.bad}</p>}</div>
                <div className="is-right"><b>{w.right}</b>{c.syntax ? <CodeBox code={m.good} /> : <p>{m.good}</p>}</div>
                <p>{m.why}</p>
              </div>
            ))}
          </section>
          <section className="lk-card">
            <h2>{w.tryT}</h2>
            {c.syntax ? <><p>{w.tryP}</p><TryIt start={rest.tryit} lang={lang} /></> : <p>{rest.tryit}</p>}
          </section>
          {c.keys && (
            <section className="lk-card is-keys">
              <h2>{w.keys}</h2>
              <ul>{c.keys.map((k) => <li key={k}><Tick />{k}</li>)}</ul>
            </section>
          )}
          <button className="lk-btn is-soft lk-save" onClick={() => window.print()}>{w.save}</button>
          <Check c={c} rest={rest} lang={lang} course={course} next={next} best={mine?.done ? mine.best ?? 0 : null} finish={(n) => study.finishChapter(c.slug, n)} />
        </>
      ) : !free && user ? (
        <section className="lk-card lk-gate" role="status">
          {failed ? <><p>{w.offline}</p><button className="lk-btn" onClick={load}>{w.retry}</button></> : <span className="lk-spin" />}
        </section>
      ) : loading ? null : (
        <section className="lk-card lk-gate">
          <h2>{w.gateT}</h2>
          <p>{w.gateP}</p>
          <Link className="lk-btn is-big" href={signupHref(here)}>{w.gateB}</Link>
          <Link className="lk-text" href={`/login?next=${encodeURIComponent(here)}`}>{w.gateL}</Link>
        </section>
      )}

      <nav className="lk-nav" aria-label={w.menu}>
        {prev ? <Link href={courseHref(lang, prev.slug, course)} rel="prev"><small>{w.prev}</small>{prev.title}</Link> : <span />}
        {next ? <Link href={courseHref(lang, next.slug, course)} rel="next"><small>{w.nextCh}</small>{next.title}</Link> : <Link href={courseHref(lang, "certificate", course)}><small>{w.nextCh}</small>{w.finalT}</Link>}
      </nav>
    </>
  );
}

function Video({ c, lang, course, seconds, onSeen }: { c: Chapter; lang: Lang; course: CourseId; seconds: number; onSeen: () => void }) {
  const seen = useRef(false);
  const video = useRef<HTMLVideoElement>(null);
  const [fresh, setFresh] = useState(true);
  return (
    <div className="lk-player">
    <video
      ref={video}
      onPlay={() => setFresh(false)}
      className="lk-video"
      src={videoOf(c.slug, lang, course)}
      poster={posterOf(c.slug, lang, course)}
      width={1280}
      height={720}
      controls={!fresh}
      playsInline
      preload="metadata"
      aria-label={c.title}
      onTimeUpdate={(e) => {
        if (!seen.current && e.currentTarget.currentTime > seconds * 0.73) {
          seen.current = true;
          onSeen();
        }
      }}
    />
    {fresh && (
      <button className="lk-play" aria-label={wordsOf(lang, course).video} onClick={() => void video.current?.play()}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
      </button>
    )}
    </div>
  );
}

function Check({ c, rest, lang, course, next, best, finish }: { c: Chapter; rest: Rest; lang: Lang; course: CourseId; next: Near; best: number | null; finish: (n: number) => void }) {
  const w = wordsOf(lang, course);
  const [stage, setStage] = useState<"start" | "ask" | "end">("start");
  const [score, setScore] = useState(0);
  const box = useRef<HTMLElement>(null);
  const go = (s: "ask" | "end") => {
    setStage(s);
    requestAnimationFrame(() => box.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const shown = stage === "end" ? score : best;
  return (
    <section id="quiz" ref={box} className="lk-card lk-check">
      {stage === "ask" ? (
        <Quiz questions={rest.mcq} lang={lang} onDone={(n) => { setScore(n); finish(n); go("end"); }} />
      ) : shown !== null ? (
        <div className="lk-end">
          <span className="lk-badge"><Tick /></span>
          <h2>{stage === "end" ? w.chDone : w.saved}</h2>
          <p><b>{shown} / {rest.mcq.length}</b> {w.chScore}</p>
          <Link className="lk-btn is-big" href={courseHref(lang, next?.slug ?? "certificate", course)}>{next ? `${w.nextCh}: ${next.title.split(":")[0]}` : w.toFinal}</Link>
          <button className="lk-text" onClick={() => go("ask")}>{w.redo}</button>
        </div>
      ) : (
        <>
          <h2>{w.quizT}</h2>
          <p>{w.quizP}</p>
          <button className="lk-btn is-big" onClick={() => go("ask")}>{w.quizGo}</button>
        </>
      )}
      <span className="lk-hide">{c.title}</span>
    </section>
  );
}
