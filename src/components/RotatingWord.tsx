"use client";

import { useEffect, useState } from "react";

const WORDS = ["smarter", "faster", "your way", "with AI"];

export default function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setIndex((i) => (i + 1) % WORDS.length), 2200);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="relative inline-block min-w-[6.5ch] text-left">
      <span
        key={WORDS[index]}
        className="word-swap bg-gradient-to-r from-violet-300 to-cyan-300 bg-clip-text text-transparent"
      >
        {WORDS[index]}
      </span>
      <span className="caret ml-0.5 text-cyan-300">|</span>
    </span>
  );
}
