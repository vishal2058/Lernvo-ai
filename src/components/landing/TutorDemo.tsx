"use client";

import { useState } from "react";
import Image from "next/image";

const TALKS = [
  {
    ask: "What does return actually do?",
    say: "Think of a function as a juice machine. You put fruit in, and return is the glass of juice that comes out.",
    code: "def square(x):\n    return x * x\n\nprint(square(4))   # 16",
    end: "Without return, the machine runs but your glass stays empty. Python calls that None.",
  },
  {
    ask: "Why is my list index wrong?",
    say: "Python starts counting at 0, so the first item is number 0 and the second is number 1.",
    code: 'days = ["Mon", "Tue", "Wed"]\n\nprint(days[1])   # Tue',
    end: "For the last item, use days[-1]. It works for a list of any length.",
  },
  {
    ask: "How does a model learn?",
    say: "It guesses, checks how wrong the guess was, then adjusts a little. Then it does that thousands of times.",
    code: "guess = w * x\nerror = guess - answer\nw = w - 0.01 * error * x",
    end: "These three lines are the heart of machine learning. The rest is doing it at a bigger scale.",
  },
];

export default function TutorDemo() {
  const [at, setAt] = useState(0);
  const t = TALKS[at];
  return (
    <section id="ai-tutor" className="lp-sec lp-tutor">
      <div className="lp-wrap lp-tutor-in">
        <div>
          <h2>Stuck at <span className="nb">2 AM?</span> Ask.</h2>
          <p className="lp-lead" style={{ marginTop: 18 }}>
            The AI tutor explains in simple words, shows an example and never makes you feel slow. Pick a question to see how it
            answers.
          </p>
          <div className="lp-asks">
            {TALKS.map((x, i) => (
              <button key={x.ask} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>
                {x.ask}
              </button>
            ))}
          </div>
        </div>
        <div className="lp-chat">
          <div className="lp-chat-top">
            <Image src="/home/robot-cutout.webp" alt="" width={360} height={430} sizes="76px" />
            <span>
              Lernvo AI Tutor
              <small>Example conversation</small>
            </span>
          </div>
          <div className="lp-talk" key={at} aria-live="polite">
            <p className="me">{t.ask}</p>
            <p>{t.say}</p>
            <pre className="lp-code" tabIndex={0}>
              <code>{t.code}</code>
            </pre>
            <p>{t.end}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
