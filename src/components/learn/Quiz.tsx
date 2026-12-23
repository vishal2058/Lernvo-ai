"use client";

import { useState } from "react";
import type { Lang, Mcq } from "@/lib/python-course";
import { CodeBox } from "./Code";
import { WORDS } from "./words";

/**
 * Asks questions one at a time. In practice, a wrong question goes to the end and comes back until it is right.
 * In a test each question is asked once.
 */
export default function Quiz({ questions, lang, test = false, onDone }: { questions: Mcq[]; lang: Lang; test?: boolean; onDone: (firstTry: number, wrong: number[]) => void }) {
  const w = WORDS[lang];
  const [queue, setQueue] = useState(() => questions.map((_, i) => i));
  const [missed, setMissed] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [seen, setSeen] = useState(1);
  const at = queue[0];
  const q = questions[at];
  const total = questions.length;
  const ok = picked === q.a;
  const right = total - queue.length + (picked !== null && (ok || test) ? 1 : 0);

  const pick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i !== q.a && !missed.includes(at)) setMissed([...missed, at]);
  };
  const next = () => {
    const rest = queue.slice(1);
    const more = ok || test ? rest : [...rest, at];
    if (!more.length) return onDone(total - missed.length, missed);
    setQueue(more);
    setPicked(null);
    setSeen(seen + 1);
  };
  const last = queue.length === 1 && (ok || test);
  return (
    <div className="lk-quiz">
      <div className="lk-quiz-top">
        <span>{seen <= total ? `${w.question} ${seen} / ${total}` : `${queue.length} ${w.left}`}</span>
        <div className="lk-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={right} aria-label={w.progress}><i style={{ width: `${(right / total) * 100}%` }} /></div>
      </div>
      <h3 className="lk-q">{q.q}</h3>
      {q.code && <CodeBox code={q.code} />}
      <div className="lk-options" key={`${at}-${seen}`}>
        {q.options.map((o, i) => (
          <button key={o} onClick={() => pick(i)} aria-disabled={picked !== null} className={picked === null ? "" : i === q.a ? "is-right" : i === picked ? "is-wrong" : "is-dim"}>
            <i>{"ABCD"[i]}</i><span>{o}</span>
          </button>
        ))}
      </div>
      <div role="status">
        {picked !== null && (
          <p className={`lk-why ${ok ? "is-right" : ""}`}><b>{ok ? w.yes : w.no}</b> {q.why} {!ok && !test && w.again}</p>
        )}
      </div>
      {picked !== null && <button className="lk-btn" autoFocus onClick={next}>{last ? w.finish : w.next}</button>}
    </div>
  );
}
