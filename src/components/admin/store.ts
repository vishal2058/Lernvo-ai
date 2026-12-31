"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { User } from "firebase/auth";
import { ApiError, call } from "./api";
import type { Cert } from "./Certificates";
import type { Req, Student } from "./People";
import type { Row } from "./parts";

export type All = { today: string; logins: boolean; days: Row[]; visits: Row[]; requests: Req[]; certificates: Cert[]; students: Student[] };
type Kept = { uid: string; at: number; data: All };

/** The last answer is kept until the tab is closed or the admin logs out, so a reload shows it at once. */
const KEEP = "lernvo-admin-all";
export const forget = () => {
  try {
    sessionStorage.removeItem(KEEP);
  } catch {}
};
function kept(uid: string): Kept | null {
  try {
    const k = JSON.parse(sessionStorage.getItem(KEEP) ?? "null") as Kept | null;
    return k?.uid === uid ? k : null;
  } catch {
    return null;
  }
}

/** Loaded again when the admin comes back and it is older than this. */
const OLD = 120000;

/** The data of all daily screens. It is loaded once, so moving between screens needs no waiting. */
export function useAll(user: User) {
  const [{ data, at }, setKept] = useState<{ data: All | null; at: number }>(() => kept(user.uid) ?? { data: null, at: 0 });
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  // An answer that was on its way while something was changed is out of date, so it is not used.
  const edits = useRef(0);
  const running = useRef<Promise<void> | null>(null);
  const last = useRef(0);

  const load = useCallback(() => {
    running.current ??= (async () => {
      setBusy(true);
      for (let i = 0; i < 3; i++) {
        const before = edits.current;
        try {
          const d = await call<All>(user, "all");
          if (edits.current !== before) continue;
          last.current = Date.now();
          setKept({ data: d, at: last.current });
          setError(null);
        } catch (e) {
          setError(e instanceof ApiError ? e : new ApiError("server", "Something went wrong. Try again."));
        }
        break;
      }
      setBusy(false);
      running.current = null;
    })();
    return running.current;
  }, [user]);

  useEffect(() => {
    void load();
    const back = () => {
      if (!document.hidden && Date.now() - last.current > OLD) void load();
    };
    document.addEventListener("visibilitychange", back);
    return () => document.removeEventListener("visibilitychange", back);
  }, [load]);

  useEffect(() => {
    if (!data) return;
    const t = setTimeout(() => {
      try {
        sessionStorage.setItem(KEEP, JSON.stringify({ uid: user.uid, at, data } satisfies Kept));
      } catch {}
    }, 300);
    return () => clearTimeout(t);
  }, [data, at, user.uid]);

  /** Shows a change at once and saves it behind the scenes. `undo` puts it back when saving did not work. */
  const change = useCallback(async <T,>(apply: (d: All) => All, undo: (d: All) => All, work: () => Promise<T>): Promise<T> => {
    const put = (f: (d: All) => All) => setKept((k) => (k.data ? { ...k, data: f(k.data) } : k));
    edits.current++;
    put(apply);
    try {
      return await work();
    } catch (e) {
      put(undo);
      throw e;
    } finally {
      edits.current++;
    }
  }, []);

  return { data, error, at, busy, load, change };
}
export type Store = ReturnType<typeof useAll>;

/** A function that never changes, so parts of a long form that did not change are not drawn again. */
export function useStable<A extends unknown[], R>(fn: (...a: A) => R) {
  const latest = useRef(fn);
  useLayoutEffect(() => {
    latest.current = fn;
  });
  return useCallback((...a: A) => latest.current(...a), []);
}

export const post = <T,>(user: User, path: string, body: unknown) => call<T>(user, path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
