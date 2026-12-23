"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import { saveChoice, tellChoice } from "./Tracker";

/** Lets a student change their mind at any time. */
export default function PrivacyChoice() {
  const { user } = useAuth();
  const [agreed, setAgreed] = useState<boolean | null>(null);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!user) return;
    let on = true;
    user.getIdToken().then((t) => fetch("/api/choice", { headers: { Authorization: `Bearer ${t}` } })).then((r) => r.json()).then((c) => on && !c.off && setAgreed(c.agreed === true), () => {});
    return () => {
      on = false;
    };
  }, [user]);
  if (!user) return <p>Log in to see or change your own choice.</p>;
  if (agreed === null) return <p>Saving activity is not switched on for this website now.</p>;
  const change = async () => {
    setText("Saving…");
    const c = await saveChoice(user, !agreed);
    if (!c || c.off) return setText("That did not work. Please try again.");
    tellChoice(c);
    setAgreed(c.agreed === true);
    setText(c.agreed ? "Saved. Thank you." : "Done. Your saved activity was deleted.");
  };
  return (
    <div className="st-choice">
      <p>{agreed ? "You said yes. Your learning activity is saved with your name." : "Your learning activity is not saved with your name."}</p>
      <button className="wk-btn line" onClick={change}>{agreed ? "Stop and delete my activity" : "I am 18 or older, save my activity"}</button>
      <p role="status">{text}</p>
    </div>
  );
}
