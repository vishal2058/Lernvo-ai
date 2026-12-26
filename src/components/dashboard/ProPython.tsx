"use client";

import { useState } from "react";
import { BLOCKS, LEVELS, type CodeTask } from "@/components/hackers/levels";
import { XP, type StudyApi } from "@/lib/study";
import CodeCheck from "./CodeCheck";
import { Bar, percent } from "./parts";

type Item = { id: string; title: string; hint: string; task: CodeTask };
const PER = LEVELS.length / BLOCKS.length;
const SETS: Item[][] = BLOCKS.map((_, b) =>
  LEVELS.slice(b * PER, (b + 1) * PER).flatMap((l, i) => l.tasks.flatMap((t, k) => (t.k === "code" ? [{ id: `pro:${b * PER + i + 1}:${k}`, title: l.title, hint: l.lesson, task: t }] : [])))
);

/** Professional Python: 200 questions where the learner writes real code. */
export default function ProPython({ study }: { study: StudyApi }) {
  const left = (b: number) => SETS[b].findIndex((x) => !study.work.includes(x.id));
  const [block, setBlock] = useState(() => Math.max(0, SETS.findIndex((_, b) => left(b) >= 0)));
  const [at, setAt] = useState(() => Math.max(0, left(block)));
  const set = SETS[block];
  const item = set[at];
  const solved = (b: number) => SETS[b].filter((x) => study.work.includes(x.id)).length;
  const done = study.work.includes(item.id);
  return (
    <>
      <div className="sd-chips" role="group" aria-label="Topic">
        {BLOCKS.map((name, b) => (
          <button key={name} aria-pressed={b === block} onClick={() => { setBlock(b); setAt(Math.max(0, left(b))); }}>{name} <small>{solved(b)}/{SETS[b].length}</small></button>
        ))}
      </div>
      <Bar value={percent(solved(block), set.length)} label={BLOCKS[block]} />
      <p className="sd-count"><span>Question {at + 1} of {set.length}</span><span>{done ? "Solved" : `+${XP.work} XP`}</span></p>
      <CodeCheck key={item.id} task={item.task} hint={item.hint} done={done} onPass={() => study.finishWork(item.id)} />
      <div className="sd-turn">
        <button className="sd-ghost" disabled={!at} onClick={() => setAt(at - 1)}>Back</button>
        <button className={done ? "sd-primary" : "sd-ghost"} disabled={at === set.length - 1} onClick={() => setAt(at + 1)}>Next question</button>
      </div>
    </>
  );
}
