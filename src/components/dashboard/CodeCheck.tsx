"use client";

import { useEffect, useRef, useState } from "react";
import { missing, type CodeTask } from "@/components/hackers/levels";
import { PythonRunner, type PyStatus, type Result } from "@/components/hackers/python";
import { Icon } from "./icons";

/** Write Python, press Run, and see which checks pass. Python is only downloaded on the first run. */
export default function CodeCheck({ task, hint, done, onPass }: { task: CodeTask; hint: string; done: boolean; onPass: () => void }) {
  const [code, setCode] = useState(task.start);
  const [result, setResult] = useState<Result | null>(null);
  const [lack, setLack] = useState<string | null>(null);
  const [state, setState] = useState<PyStatus | "idle">("idle");
  const [busy, setBusy] = useState(false);
  const [help, setHelp] = useState<"hint" | "answer" | null>(null);
  const [tries, setTries] = useState(0);
  const py = useRef<PythonRunner | null>(null);
  useEffect(() => () => py.current?.dispose(), []);

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setResult(null);
    if (!py.current) {
      py.current = new PythonRunner(setState);
      void py.current.load();
    } else if (state === "failed") void py.current.load();
    const r = await py.current.check(code, task);
    const without = missing(task, code);
    setLack(without);
    setResult(r);
    setTries((n) => n + 1);
    setBusy(false);
    if (r.ok && !without) onPass();
  };
  const good = result?.ok && !lack;

  return (
    <div className="sd-code">
      <p className="sd-task">{task.task}</p>
      {task.out !== undefined && <pre className="sd-want"><small>It must print</small>{task.out}</pre>}
      <textarea
        value={code}
        onChange={(e) => setCode(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            e.preventDefault();
            void run();
          } else if (e.key === "Enter") {
            // Keep the indent, and go one step deeper after a colon.
            const at = e.currentTarget.selectionStart;
            const line = code.slice(0, at).split("\n").pop() ?? "";
            const pad = (line.match(/^\s*/)?.[0] ?? "") + (line.trimEnd().endsWith(":") ? "    " : "");
            if (!pad) return;
            e.preventDefault();
            e.currentTarget.setRangeText(`\n${pad}`, at, e.currentTarget.selectionEnd, "end");
            setCode(e.currentTarget.value);
          }
        }}
        rows={Math.max(7, code.split("\n").length + 2)}
        placeholder="Write your Python here"
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        aria-label="Python code"
      />
      <div className="sd-code-bar">
        <button className="sd-primary" onClick={run} disabled={busy}><Icon name="play" /> {busy ? (state === "loading" ? "Loading Python…" : "Checking…") : "Run and check"}</button>
        <button className="sd-ghost" aria-expanded={help === "hint"} onClick={() => setHelp(help === "hint" ? null : "hint")}>Hint</button>
        {(tries > 1 || done) && <button className="sd-ghost" aria-expanded={help === "answer"} onClick={() => setHelp(help === "answer" ? null : "answer")}>Answer</button>}
      </div>
      {help === "hint" && <p className="sd-note">{hint}</p>}
      {help === "answer" && <pre className="sd-want"><small>One way to do it</small>{task.sol}</pre>}
      <div role="status">
        {result && (
          <div className={`sd-result ${good ? "is-good" : ""}`}>
            <b>{good ? "All checks passed. Well done!" : result.error ? `${result.error.kind}${result.error.line ? ` on line ${result.error.line}` : ""}` : lack && result.ok ? `Right result. Now use ${lack} to solve it.` : "Not yet. Look at the check that failed."}</b>
            {result.error && <p>{result.error.text}</p>}
            {result.tests.map((t) => (
              <p key={t.expr} className={t.ok ? "is-ok" : ""}>
                <Icon name={t.ok ? "check" : "close"} />
                <span><code>{t.expr}</code>{t.ok ? "" : t.error ? ` ${t.error.kind}: ${t.error.text}` : ` gave ${t.got}, needed ${t.want}`}</span>
              </p>
            ))}
            {!good && !result.error && task.out !== undefined && <p>You printed: <code>{result.out || "nothing"}</code></p>}
          </div>
        )}
      </div>
    </div>
  );
}
