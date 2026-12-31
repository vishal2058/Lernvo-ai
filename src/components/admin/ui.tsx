"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AIcon } from "./parts";

type Question = {
  title: string;
  /** What will happen, one line each. */
  points?: string[];
  yes: string;
  no?: string;
  danger?: boolean;
  /** Asks for a line of text too. */
  write?: { label: string; value: string };
};
type Ui = {
  /** null when the admin says no, otherwise the text that was written (or an empty text). */
  ask: (q: Question) => Promise<string | null>;
  tell: (text: string, bad?: boolean) => void;
};
const Box = createContext<Ui>({ ask: async () => null, tell: () => {} });
export const useUi = () => useContext(Box);

export function Dialog({ onClose, className = "", label, children }: { onClose: () => void; className?: string; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog ref={ref} aria-label={label} className={`ad-dialog ${className}`} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div>{children}</div>
    </dialog>
  );
}

function Ask({ q, done }: { q: Question; done: (a: string | null) => void }) {
  const [text, setText] = useState(q.write?.value ?? "");
  return (
    <Dialog onClose={() => done(null)} label={q.title}>
      <form className="ad-ask" onSubmit={(e) => { e.preventDefault(); done(text); }}>
        <span className={`ad-ask-mark ${q.danger ? "danger" : ""}`}><AIcon name={q.danger ? "warn" : "info"} /></span>
        <h2>{q.title}</h2>
        {q.points && (
          <>
            <h3>What will happen</h3>
            <ul>{q.points.map((p) => <li key={p}>{p}</li>)}</ul>
          </>
        )}
        {q.write && <label>{q.write.label}<input type="text" maxLength={300} value={text} onChange={(e) => setText(e.target.value)} /></label>}
        <div className="ad-ask-acts">
          <button type="button" className="ad-btn line" autoFocus={!q.write} onClick={() => done(null)}>{q.no ?? "No, go back"}</button>
          <button className={`ad-btn ${q.danger ? "red" : "full"}`}>{q.yes}</button>
        </div>
      </form>
    </Dialog>
  );
}

export function UiProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState<{ q: Question; done: (a: string | null) => void } | null>(null);
  const [toast, setToast] = useState<{ text: string; bad: boolean; id: number } | null>(null);
  const ask = useCallback((q: Question) => new Promise<string | null>((resolve) => setOpen({ q, done: (a) => { setOpen(null); resolve(a); } })), []);
  const tell = useCallback((text: string, bad = false) => setToast({ text, bad, id: Date.now() }), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.bad ? 8000 : 3200);
    return () => clearTimeout(t);
  }, [toast]);
  const ui = useMemo(() => ({ ask, tell }), [ask, tell]);
  return (
    <Box.Provider value={ui}>
      {children}
      {open && <Ask q={open.q} done={open.done} />}
      <div className="ad-toasts" role="status">
        {toast && (
          <p key={toast.id} className={toast.bad ? "bad" : ""}>
            <AIcon name={toast.bad ? "warn" : "check"} />
            {toast.text}
            {toast.bad && <button aria-label="Close" onClick={() => setToast(null)}><AIcon name="close" /></button>}
          </p>
        )}
      </div>
    </Box.Provider>
  );
}
