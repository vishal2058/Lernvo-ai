"use client";

import { useState } from "react";
import { QUESTIONS, type Topic } from "@/lib/pythonQuiz";
import { XP, type StudyApi } from "@/lib/study";
import "./study.css";

/** One Python question at a time: tap an answer, see why, tap Next. */
export default function Practice({ study, topics }: { study: StudyApi; topics?: Topic[] }) {
  const pool = topics ? QUESTIONS.filter((q) => topics.includes(q.topic)) : QUESTIONS;
  // Start at the first unsolved question and keep it until Next is tapped.
  const [index, setIndex] = useState<number | null>(null);
  const [picked, setPicked] = useState<number | null>(null);
  const firstOpen = pool.findIndex((q) => !study.solved.includes(q.id));
  const at = index ?? Math.max(0, firstOpen);
  const q = pool[at];
  const solved = pool.filter((p) => study.solved.includes(p.id)).length;
  const right = picked === q.a;

  const pick = (i: number) => {
    if (picked !== null) return;
    setIndex(at);
    setPicked(i);
    if (i === q.a) study.solve(q.id);
  };
  const next = () => {
    let n = (at + 1) % pool.length;
    for (let k = 0; k < pool.length && study.solved.includes(pool[n].id); k++) n = (n + 1) % pool.length;
    // Everything solved: carry on from the next one as revision.
    if (study.solved.includes(pool[n].id)) n = (at + 1) % pool.length;
    setIndex(n);
    setPicked(null);
  };

  return (
    <div className="st-quiz">
      <div className="st-meta">
        <span>{q.topic}</span>
        <span>{solved} of {pool.length} solved</span>
      </div>
      <p className="st-q">{q.q}</p>
      {q.code && <pre tabIndex={0}><code>{q.code}</code></pre>}
      <div className="st-options">
        {q.options.map((o, i) => (
          <button
            key={o}
            onClick={() => pick(i)}
            aria-disabled={picked !== null}
            className={picked === null ? "" : i === q.a ? "is-right" : i === picked ? "is-wrong" : "is-dim"}
          >
            {o}
          </button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <p className={`st-why ${right ? "is-right" : ""}`}>
            <b>{right ? `Correct. +${XP.question} XP` : "Not quite."}</b> {q.why}
          </p>
        )}
      </div>
      {picked !== null && (
        <button className="st-primary" onClick={next}>
          {solved === pool.length ? "Next, for revision" : "Next question"}
        </button>
      )}
    </div>
  );
}
