"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CodeTask } from "./levels";

const WORDS = "and as assert async await break case class continue def del elif else except finally for from global if import in is lambda match nonlocal not or pass raise return try while with yield".split(" ");
const TOKEN = /(#.*)|([fFrRbB]?"""[\s\S]*?(?:"""|$)|[fFrRbB]?'''[\s\S]*?(?:'''|$)|[fFrRbB]?"(?:\\.|[^"\\\n])*"?|[fFrRbB]?'(?:\\.|[^'\\\n])*'?)|(\b\d[\w.]*)|(@?[A-Za-z_]\w*)|([^\s\w])/g;

/** Python with colours. */
export function Highlight({ code }: { code: string }) {
  const parts = useMemo(() => {
    const out: React.ReactNode[] = [];
    let last = 0;
    for (const m of code.matchAll(TOKEN)) {
      if (m.index > last) out.push(code.slice(last, m.index));
      const [s, comment, str, num, word] = m;
      const next = code[m.index + s.length];
      const c = comment ? "com" : str ? "str" : num ? "num" : word ? (WORDS.includes(word) ? "kw" : /^(True|False|None|self|cls)$/.test(word) ? "num" : word[0] === "@" ? "kw" : next === "(" ? "fn" : "") : "op";
      out.push(c ? <i key={m.index} className={c}>{s}</i> : s);
      last = m.index + s.length;
    }
    out.push(code.slice(last));
    return out;
  }, [code]);
  return <>{parts}</>;
}

/** Tappable pieces for phones: names from this task in mixed order, then symbols. */
function chipsFor(task: CodeTask) {
  const found = new Set<string>();
  for (const m of task.sol.matchAll(TOKEN)) {
    const s = m[0];
    if (m[1] || m[5] || s.length > 26) continue;
    found.add(s);
  }
  const list = [...found];
  const seed = task.sol.length;
  return list.map((s, i) => [s, ((i + 3) * 7919 * seed) % 997] as const).sort((a, b) => a[1] - b[1]).map(([s]) => s);
}
const SYMBOLS = ["(", ")", ":", "=", '"', "[", "]", ",", ".", "+", "-", "*", "/", "%", "<", ">", "!", "{", "}", "_", "'", "&", "|", "^", "#", "\\"];

export default function CodeEditor({ task, code, busy, touch, onChange, onRun }: { task: CodeTask; code: string; busy: boolean; touch: boolean; onChange: (s: string) => void; onRun: () => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [chips, setChips] = useState(true);
  const words = useMemo(() => chipsFor(task), [task]);
  const tapping = touch && chips;
  const oneLine = !task.sol.includes("\n") && !task.start.includes("\n");
  const lines = code.split("\n").length;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!touch) el.focus({ preventScroll: true });
    el.setSelectionRange(el.value.length, el.value.length);
  }, [task, touch]);

  // execCommand keeps the browser's own undo working; setRangeText is the fallback.
  const insert = (text: string, back = 0) => {
    const el = ref.current;
    if (!el || busy) return;
    if (document.activeElement !== el) el.focus({ preventScroll: true });
    if (!document.execCommand("insertText", false, text)) {
      el.setRangeText(text, el.selectionStart, el.selectionEnd, "end");
      onChange(el.value);
    }
    if (back) el.setSelectionRange(el.selectionStart - back, el.selectionStart - back);
  };
  const remove = (n: number) => {
    const el = ref.current!;
    if (busy) return;
    if (document.activeElement !== el) el.focus({ preventScroll: true });
    if (el.selectionStart === el.selectionEnd) el.setSelectionRange(Math.max(0, el.selectionStart - n), el.selectionEnd);
    if (el.selectionStart === el.selectionEnd) return;
    if (!document.execCommand("delete")) {
      el.setRangeText("", el.selectionStart, el.selectionEnd, "end");
      onChange(el.value);
    }
  };
  const lineBefore = () => {
    const el = ref.current!;
    return el.value.slice(el.value.lastIndexOf("\n", el.selectionStart - 1) + 1, el.selectionStart);
  };
  const newline = () => {
    const line = lineBefore();
    let pad = line.match(/^ */)![0].length;
    if (/:\s*(#.*)?$/.test(line)) pad += 4;
    else if (/^\s*(return|break|continue|pass|raise)\b/.test(line)) pad = Math.max(0, pad - 4);
    insert("\n" + " ".repeat(pad));
  };
  const backspace = () => {
    const line = lineBefore();
    const el = ref.current!;
    const spaces = line.length > 0 && !line.trim() && el.selectionStart === el.selectionEnd;
    remove(spaces ? ((line.length - 1) % 4) + 1 : 1);
  };
  const chip = (s: string) => {
    const line = lineBefore();
    const needsGap = /[\w"')\]}]$/.test(line) && /^[\w"'@]/.test(s) && !/[.(\[]$/.test(line);
    insert((needsGap ? " " : "") + s + (WORDS.includes(s) && !["break", "continue", "pass", "else", "try", "finally", "lambda"].includes(s) ? " " : ""));
  };
  const symbol = (s: string) => {
    const spaced = "=+-*/%<>&|^".includes(s);
    const line = lineBefore();
    if (spaced && s === "=" && /[=<>!+\-*/%&|^] $/.test(line)) {
      // turn "= " into "== "
      remove(1);
      insert("= ");
    } else if (spaced && "*/<>".includes(s) && line.endsWith(s + " ")) {
      remove(1);
      insert(s + " ");
    } else if (spaced) insert((line && !line.endsWith(" ") && !/[(\[,]$/.test(line) ? " " : "") + s + (/[(\[,]$/.test(line.trimEnd()) || !line.trim() ? "" : " "));
    else insert(s === "," ? ", " : s);
  };

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) onRun();
      else if (oneLine && !e.shiftKey && !code.includes("\n") && !code.trimEnd().endsWith(":")) onRun();
      else newline();
    } else if (e.key === "Tab" && !e.shiftKey) {
      e.preventDefault();
      insert("    ");
    } else if (e.key === "Tab" && !lineBefore().trim() && lineBefore()) {
      e.preventDefault();
      backspace();
    } else if (e.key === "Backspace" && !e.ctrlKey && !e.metaKey && !e.altKey && lineBefore() && !lineBefore().trim() && ref.current!.selectionStart === ref.current!.selectionEnd) {
      e.preventDefault();
      backspace();
    }
  };
  // Keep the caret where it is when a chip is tapped.
  const hold = (e: React.PointerEvent) => e.preventDefault();

  return (
    <>
      <div className="hk-editor" onClick={() => ref.current?.focus()}>
        <ol aria-hidden="true">{Array.from({ length: lines }, (_, i) => <li key={i}>{i + 1}</li>)}</ol>
        <div className="hk-code">
          <pre aria-hidden="true"><Highlight code={code} />{"\n"}</pre>
          <textarea
            ref={ref}
            value={code}
            onChange={(e) => onChange(e.target.value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\t/g, "    "))}
            onKeyDown={onKey}
            readOnly={busy}
            inputMode={tapping ? "none" : "text"}
            aria-label="Write your Python code here"
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            rows={lines}
          />
        </div>
      </div>
      {touch && (
        <div className="hk-pad" onPointerDown={hold}>
          {chips && (
            <div className="hk-chips">
              {words.map((w) => (
                <button key={w} type="button" onClick={() => chip(w)}>{w}</button>
              ))}
            </div>
          )}
          <div className="hk-chips hk-symbols">
            {SYMBOLS.map((s) => (
              <button key={s} type="button" onClick={() => symbol(s)} aria-label={`Insert ${s}`}>{s}</button>
            ))}
          </div>
          <div className="hk-keys">
            <button type="button" onClick={() => setChips(!chips)}>{chips ? "Keyboard" : "Tap words"}</button>
            <button type="button" onClick={() => insert(" ")}>Space</button>
            <button type="button" onClick={() => insert("    ")} aria-label="Indent">Tab</button>
            <button type="button" onClick={newline} aria-label="New line">New line</button>
            <button type="button" onClick={backspace} aria-label="Delete">Delete</button>
          </div>
        </div>
      )}
    </>
  );
}
