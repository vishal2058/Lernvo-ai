"use client";

import { useEffect, useRef, useState } from "react";
import { PythonRunner, type PyStatus } from "@/components/hackers/python";
import type { CodeTask } from "@/components/hackers/levels";
import type { Lang } from "@/lib/python-course";
import { WORDS } from "./words";

/** A small editor that runs real Python in the browser. Python is only downloaded when Run is pressed. */
export default function TryIt({ start, lang }: { start: string; lang: Lang }) {
  const w = WORDS[lang];
  const [code, setCode] = useState(start);
  const [out, setOut] = useState<{ text: string; bad?: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<PyStatus | "idle">("idle");
  const py = useRef<PythonRunner | null>(null);
  useEffect(() => () => py.current?.dispose(), []);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setOut(null);
    if (!py.current) {
      py.current = new PythonRunner(setState);
      void py.current.load();
    } else if (state === "failed") void py.current.load();
    const r = await py.current.check(code, { k: "code", out: "" } as unknown as CodeTask);
    const err = r.error ? `${r.error.kind}${r.error.line ? ` (line ${r.error.line})` : ""}: ${r.error.text}` : "";
    setOut({ text: [r.out, err].filter(Boolean).join("\n") || w.nothing, bad: !!r.error });
    setBusy(false);
  };
  return (
    <div className="lk-try">
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            void run();
          }
        }}
        rows={Math.max(4, code.split("\n").length + 1)}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label="Python code"
      />
      <div className="lk-try-bar">
        <button className="lk-btn" onClick={run} disabled={busy}>{busy ? (state === "loading" ? w.loading : w.running) : w.run}</button>
        {code !== start && <button className="lk-text" onClick={() => { setCode(start); setOut(null); }}>{w.reset}</button>}
      </div>
      <div role="status">
        {out && <div className={`lk-out ${out.bad ? "is-bad" : ""}`}><span>{w.output}</span><pre>{out.text}</pre></div>}
      </div>
    </div>
  );
}
