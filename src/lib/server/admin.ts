import { answer, notAdmin } from "@/lib/admin/auth";
import { explainStorage, hasStorage } from "./firebase";

/** Every private admin address runs through here: first the login, then the storage, then the work. */
export const forAdmin = (work: (request: Request) => Promise<unknown>) => async (request: Request) => {
  const no = await notAdmin(request);
  if (no) return no;
  if (!hasStorage()) return answer({ error: "storage", text: "The private storage is not connected yet." }, 503);
  try {
    const out = await work(request);
    return out instanceof Response ? out : answer(out);
  } catch (e) {
    const { code, text } = explainStorage(e);
    return answer({ error: code, text }, 502);
  }
};
export const bad = (text: string) => answer({ error: "bad", text }, 400);
export const bodyOf = async (r: Request) => ((await r.json().catch(() => null)) ?? {}) as Record<string, unknown>;
export const ID = /^[A-Za-z0-9_-]{6,128}$/;
