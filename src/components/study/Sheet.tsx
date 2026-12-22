"use client";

import { useEffect, useRef, type ReactNode } from "react";
import "./study.css";

/** A small window: centred on laptops, sliding up from the bottom on phones. */
export default function Sheet({ title, onClose, children, mark }: { title: string; onClose: () => void; children: ReactNode; mark?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="st-sheet"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div>
        <header>
          {mark}
          <h2>{title}</h2>
          <button className="st-close" aria-label="Close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}
