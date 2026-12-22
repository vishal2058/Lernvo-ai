import pkg from "../../../package.json";
import type { CodeTask } from "./levels";

export type Problem = { kind: string; text: string; line: number | null };
export type TestResult = { expr: string; want: string; got?: string; ok: boolean; error?: Problem };
export type Result = { ok: boolean; parsed?: boolean; tests: TestResult[]; out: string; error?: Problem };
export type PyStatus = "loading" | "ready" | "failed";

const BASE = `/python/${pkg.dependencies.pyodide}/`;
const LIMIT = 5000;

/** Owns the Python worker: loads it, runs code in it, and replaces it when code never finishes. */
export class PythonRunner {
  private worker: Worker | null = null;
  private waiting: ((r: Result) => void) | null = null;
  private seq = 0;
  private ready: Promise<boolean> = Promise.resolve(false);
  constructor(private onStatus: (s: PyStatus) => void) {}

  load() {
    this.worker?.terminate();
    this.onStatus("loading");
    const w = new Worker("/hackers/worker.js", { type: "module" });
    this.worker = w;
    this.ready = new Promise((done) => {
      const settle = (ok: boolean) => {
        if (this.worker === w) this.onStatus(ok ? "ready" : "failed");
        done(ok);
      };
      w.onerror = () => settle(false);
      w.onmessage = ({ data }) => {
        if (data.type === "ready") settle(true);
        else if (data.type === "fail") settle(false);
        else if (data.type === "result" && data.id === this.seq) {
          this.waiting?.(data.result);
          this.waiting = null;
        }
      };
      w.postMessage({ type: "init", base: location.origin + BASE });
    });
    return this.ready;
  }

  async check(code: string, task: CodeTask): Promise<Result> {
    if (!(await this.ready)) return { ok: false, tests: [], out: "", error: { kind: "Offline", text: "Python did not load. Check your internet and try again.", line: null } };
    const id = ++this.seq;
    return new Promise((done) => {
      const timer = setTimeout(() => {
        this.waiting = null;
        void this.load();
        done({ ok: false, parsed: true, tests: [], out: "", error: { kind: "Too slow", text: "Your code ran for too long. Look for a loop that never ends.", line: null } });
      }, LIMIT);
      this.waiting = (r) => {
        clearTimeout(timer);
        done(r);
      };
      this.worker!.postMessage({ type: "check", id, code, task: { tests: task.tests, out: task.out, stdin: task.stdin } });
    });
  }

  dispose() {
    this.worker?.terminate();
    this.worker = null;
  }
}
