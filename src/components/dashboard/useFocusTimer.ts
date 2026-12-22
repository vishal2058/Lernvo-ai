import { useEffect, useRef, useState } from "react";

/** A countdown that keeps running while its window is closed. */
export function useFocusTimer(onDone: (minutes: number) => void) {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [state, setState] = useState<"idle" | "running" | "paused" | "done">("idle");
  const endAt = useRef(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    if (state !== "running") return;
    // Worked out from the clock, so a sleeping phone still ends on time.
    const tick = () => {
      const s = Math.max(0, Math.ceil((endAt.current - Date.now()) / 1000));
      setLeft(s);
      if (s === 0) {
        setState("done");
        done.current(minutes);
      }
    };
    const id = setInterval(tick, 500);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [state, minutes]);

  return {
    minutes,
    left,
    state,
    text: `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")}`,
    choose: (m: number) => {
      setMinutes(m);
      setLeft(m * 60);
      setState("idle");
    },
    start: () => {
      const s = state === "done" ? minutes * 60 : left;
      endAt.current = Date.now() + s * 1000;
      setLeft(s);
      setState("running");
    },
    pause: () => setState("paused"),
  };
}
export type FocusTimer = ReturnType<typeof useFocusTimer>;
