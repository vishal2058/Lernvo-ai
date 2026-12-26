"use client";

import { useEffect, useRef } from "react";
import { useAuth } from "@/components/AuthProvider";
import { adoptGuest, useStudy } from "@/lib/study";

/** Who is studying, and what they have finished. Work done before signing up moves into the account. */
export function useLearner() {
  const { user, loading } = useAuth();
  const study = useStudy(user?.uid);
  useEffect(() => {
    if (user) adoptGuest(user.uid);
  }, [user]);
  return { user, loading, study };
}

/** Counts a minute of study while the page is open, on screen, and was touched in the last three minutes. */
export function useStudyClock(add: () => void) {
  const count = useRef(add);
  useEffect(() => {
    count.current = add;
  });
  useEffect(() => {
    let last = Date.now();
    const touch = () => (last = Date.now());
    const events = ["pointerdown", "keydown", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, touch, { passive: true }));
    const id = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - last < 180000) count.current();
    }, 60000);
    return () => {
      clearInterval(id);
      events.forEach((e) => window.removeEventListener(e, touch));
    };
  }, []);
}
