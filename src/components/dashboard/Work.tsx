"use client";

import { XP, type StudyApi } from "@/lib/study";
import CodeCheck from "./CodeCheck";
import { PREFIX } from "./data";
import { Icon } from "./icons";
import { Back, Bar, Intro, percent, Pic, Ring } from "./parts";
import { ASSIGNMENTS, assignId, PROJECTS, stepId, stepsDone } from "./homework";

/** Small programs. A list first, then one assignment with its editor. */
export function Assignments({ study, sub, chapters }: { study: StudyApi; sub: string; chapters: number }) {
  const base = `${PREFIX}assignments`;
  const has = (id: string) => study.work.includes(id);
  const done = ASSIGNMENTS.filter((a) => has(assignId(a))).length;
  const at = ASSIGNMENTS.findIndex((a) => a.id === sub);
  const one = ASSIGNMENTS[at];
  if (one) {
    const after = ASSIGNMENTS[at + 1];
    const passed = has(assignId(one));
    return (
      <>
        <Back href={base}>All assignments</Back>
        <section className="sd-glass sd-panel sd-narrow">
          <header><h2>{at + 1}. {one.title}</h2><span className={`sd-tag ${passed ? "is-done" : ""}`}>{passed ? "Done" : `+${XP.work} XP`}</span></header>
          <p className="sd-lead">{one.about}</p>
          <CodeCheck key={one.id} task={one.task} hint={one.hint} done={passed} onPass={() => study.finishWork(assignId(one))} />
          {passed && after && <a className="sd-primary sd-full" href={`${base}/${after.id}`}>Next: {after.title} <Icon name="arrow" /></a>}
        </section>
      </>
    );
  }
  const next = ASSIGNMENTS.findIndex((a) => !has(assignId(a)));
  return (
    <>
      <Intro pic="assignments" title="Python assignments" text="Ten small programs. Write the code here and it is checked at once.">
        <Ring value={percent(done, ASSIGNMENTS.length)} label="Assignments"><b>{done}<small>/{ASSIGNMENTS.length}</small></b></Ring>
      </Intro>
      <ol className="sd-cards">
        {ASSIGNMENTS.map((a, i) => {
          const ok = has(assignId(a));
          return (
            <li key={a.id}>
              <a href={`${base}/${a.id}`} className={`sd-glass sd-row ${i === next ? "is-now" : ""}`}>
                <i className={`sd-num ${ok ? "is-done" : ""}`}>{ok ? <Icon name="check" /> : i + 1}</i>
                <span><b>{a.title}</b><small>{ok ? "Done" : a.after > chapters ? `Best after Python chapter ${a.after}` : a.about}</small></span>
                {i === next ? <strong>Start</strong> : <Icon name="right" />}
              </a>
            </li>
          );
        })}
      </ol>
    </>
  );
}

/** Bigger things to build. The learner ticks each step. */
export function Projects({ study, sub }: { study: StudyApi; sub: string }) {
  const base = `${PREFIX}projects`;
  const one = PROJECTS.find((p) => p.id === sub);
  if (one) {
    const n = stepsDone(one, study.work);
    const next = one.steps.findIndex((_, i) => !study.work.includes(stepId(one, i)));
    return (
      <>
        <Back href={base}>All projects</Back>
        <Intro pic={one.icon} title={one.title} text={one.line}>
          <Ring value={percent(n, one.steps.length)} label={one.title}><b>{n}<small>/{one.steps.length}</small></b></Ring>
        </Intro>
        <section className="sd-glass sd-panel sd-tasks">
          <header><h2>Steps</h2><span className="sd-side">{one.uses}</span></header>
          <ul>
            {one.steps.map((s, i) => {
              const ok = study.work.includes(stepId(one, i));
              return (
                <li key={s} className={ok ? "is-done" : ""}>
                  <button role="checkbox" aria-checked={ok} onClick={() => study.toggleWork(stepId(one, i))}><i>{ok && <Icon name="check" />}</i><span>{s}</span></button>
                </li>
              );
            })}
          </ul>
          <p className="sd-push">{next < 0 ? "Project complete. Show it to your class and add it to your resume." : `Next step: ${one.steps[next]}.`}</p>
          <a className="sd-primary sd-full" href="https://colab.research.google.com/" target="_blank" rel="noopener noreferrer">Build it in Google Colab, free <Icon name="arrow" /></a>
        </section>
      </>
    );
  }
  return (
    <>
      <Intro pic="projects" title="Build real projects" text="Five projects for your resume. Tick each step as you finish it." />
      <ul className="sd-cards">
        {PROJECTS.map((p) => {
          const n = stepsDone(p, study.work);
          return (
            <li key={p.id}>
              <a href={`${base}/${p.id}`} className="sd-glass sd-row">
                <Pic name={p.icon} size={54} />
                <span><b>{p.title}</b><small>{p.line}</small><Bar value={percent(n, p.steps.length)} label={p.title} /></span>
                <strong>{n}/{p.steps.length}</strong>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
