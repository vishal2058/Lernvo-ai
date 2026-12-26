import type { ReactNode } from "react";
import { Icon } from "./icons";

export const percent = (value: number, of: number) => (of ? Math.min(100, Math.round((value / of) * 100)) : 0);
export const plural = (n: number, one: string) => `${n} ${n === 1 ? one : `${one}s`}`;
/** 95 -> "1h 35m" */
export const clock = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}`);

export function Pic({ name, size = 64 }: { name: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="sd-pic" src={`/dashboard/i-${name}.webp`} alt="" width={size} height={size} draggable={false} />;
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <span className="sd-bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${value}%` }} />
    </span>
  );
}

export function Ring({ value, label, big, children }: { value: number; label: string; big?: boolean; children: ReactNode }) {
  return (
    <div className={`sd-ring ${big ? "is-big" : ""}`} role="img" aria-label={`${label} ${value}%`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="42" />
        {value > 0 && <circle cx="50" cy="50" r="42" pathLength={100} strokeDasharray={`${value} 100`} />}
      </svg>
      {children}
    </div>
  );
}

export function Panel({ title, pic, action, className = "", children }: { title: string; pic?: string; action?: ReactNode; className?: string; children: ReactNode }) {
  return (
    <section className={`sd-glass sd-panel ${className}`}>
      <header>
        <h2>{pic && <Pic name={pic} size={30} />}{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export function Switch<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="sd-switch" role="group" aria-label={label}>
      {options.map(([id, text]) => <button key={id} aria-pressed={value === id} onClick={() => onChange(id)}>{text}</button>)}
    </div>
  );
}

/** The top of an inner screen: picture, one line, and a number. */
export function Intro({ pic, title, text, children }: { pic: string; title: string; text: string; children?: ReactNode }) {
  return (
    <section className="sd-glass sd-intro">
      <Pic name={pic} size={76} />
      <div><h2>{title}</h2><p>{text}</p></div>
      {children}
    </section>
  );
}

export const Back = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} className="sd-back"><Icon name="right" /> {children}</a>;
