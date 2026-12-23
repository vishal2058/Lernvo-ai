"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { drawCertificate, type Printed } from "@/components/learn/certificate";
import { Ico } from "@/components/front/Icons";

type Answer = { found?: boolean; off?: boolean; cancelled?: boolean; certificate?: Printed & { kind: string } };

export default function VerifyBox() {
  const [id, setId] = useState("");
  const [answer, setAnswer] = useState<Answer | "wait" | null>(null);
  const [src, setSrc] = useState("");

  const look = useCallback(async (number: string) => {
    setAnswer("wait");
    setSrc("");
    const a: Answer = await fetch(`/api/verify?id=${encodeURIComponent(number)}`).then((r) => r.json(), () => ({ off: true }));
    setAnswer(a);
    if (a.certificate) setSrc(await drawCertificate(a.certificate).catch(() => ""));
  }, []);

  useEffect(() => {
    const from = new URLSearchParams(location.search).get("id");
    if (!from) return;
    const t = setTimeout(() => { setId(from); void look(from); });
    return () => clearTimeout(t);
  }, [look]);

  const c = answer && answer !== "wait" ? answer.certificate : undefined;
  return (
    <>
      <form className="st-check" onSubmit={(e: FormEvent) => { e.preventDefault(); if (id.trim()) void look(id.trim()); }}>
        <label htmlFor="number">Certificate number</label>
        <div>
          <input id="number" value={id} onChange={(e) => setId(e.target.value)} placeholder="LA-WS-…" autoCapitalize="characters" spellCheck={false} required />
          <button className="wk-btn full" disabled={answer === "wait"}>Check</button>
        </div>
      </form>
      <div role="status">
        {answer === "wait" && <p className="st-said">Checking…</p>}
        {answer && answer !== "wait" && !c && (
          <p className="st-said">{answer.off ? "The check is not working right now. Please try again later." : answer.cancelled ? "This certificate was cancelled by Lernvo AI." : "We could not find this number. Look at the certificate again and type it exactly."}</p>
        )}
        {c && (
          <div className="wk-card st-found">
            <p className="ok"><Ico name="award" /> This certificate is real.</p>
            <dl>
              <div><dt>Name</dt><dd>{c.name}</dd></div>
              <div><dt>For</dt><dd>{c.title}</dd></div>
              {c.college && <div><dt>College</dt><dd>{c.college}</dd></div>}
              <div><dt>Date</dt><dd>{new Date(c.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</dd></div>
              <div><dt>Number</dt><dd>{c.id}</dd></div>
            </dl>
            {src && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={`Certificate of ${c.name}`} width={2000} height={1414} />
                <a className="wk-btn full" href={src} download={`Lernvo-AI-Certificate-${c.id}.png`}>Download</a>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
}
