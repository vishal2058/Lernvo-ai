"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { Ico } from "./Icons";

const watchHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** One form for colleges and companies. The menu links #colleges and #companies choose which. */
export default function ConnectForm({ topics, email, phone, whatsapp, words }: { topics: string[]; email: string; phone: string; whatsapp: string; words: { college: string; company: string } }) {
  const hash = useSyncExternalStore(watchHash, () => window.location.hash, () => "");
  const company = hash === "#companies";
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const lines = [
      `Name: ${get("name")}`,
      `Post: ${get("post")}`,
      `${company ? "Company" : "College"}: ${get("place")}`,
      `Phone: ${get("phone")}`,
      `Workshop: ${get("topic")}`,
      `Number of ${company ? "people" : "students"}: ${get("count")}`,
    ];
    const subject = `Workshop request from ${get("place")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
    setSent(true);
  };

  return (
    <section id="colleges" className="wk-sec">
      <span id="companies" className="wk-anchor" />
      <div className="wk-wrap wk-connect">
        <div className="wk-say">
          <h2 className="wk-h2">
            Bring AI to your <em data-wk="where">{company ? "company" : "college"}</em>
          </h2>
          <p data-wk="lead">{company ? words.company : words.college}</p>
          <a className="wk-mail" href={`mailto:${email}`}>
            <Ico name="mail" /> {email}
          </a>
          {phone && (
            <a className="wk-mail" href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
              <Ico name="phone" /> {phone}
            </a>
          )}
          {whatsapp && (
            <a className="wk-mail" href={`https://wa.me/${whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener">
              <Ico name="chat" /> WhatsApp us
            </a>
          )}
        </div>
        <form className="wk-card wk-form" onSubmit={submit}>
          <div className="wk-tabs">
            <a href="#colleges" className={company ? "" : "on"} aria-current={company ? undefined : "true"}>
              <Ico name="cap" /> College
            </a>
            <a href="#companies" className={company ? "on" : ""} aria-current={company ? "true" : undefined}>
              <Ico name="building" /> Company
            </a>
          </div>
          <label>
            Your name
            <input name="name" required autoComplete="name" />
          </label>
          <label>
            Your post
            <input name="post" autoComplete="organization-title" />
          </label>
          <label>
            <span data-wk="place">{company ? "Company name" : "College name"}</span>
            <input name="place" required autoComplete="organization" />
          </label>
          <label>
            Phone number
            <input name="phone" type="tel" required autoComplete="tel" />
          </label>
          <label>
            Workshop
            <select name="topic" defaultValue={topics[0]}>
              {topics.map((t) => (
                <option key={t}>{t}</option>
              ))}
              <option>Help us choose</option>
            </select>
          </label>
          <label>
            <span data-wk="count">{company ? "Number of people" : "Number of students"}</span>
            <input name="count" type="number" min={1} inputMode="numeric" />
          </label>
          <button className="wk-btn full">
            Send Request <Ico name="arrow" />
          </button>
          <p role="status" data-wk="status">
            {sent ? `Your email app should open with the request ready to send. If it does not, write to ${email}.` : ""}
          </p>
        </form>
      </div>
    </section>
  );
}
