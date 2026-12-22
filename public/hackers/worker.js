// Runs the learner's Python away from the page, so an endless loop can be stopped safely.
let check;

const HARNESS = `
import sys, io, json, ast, os, builtins, contextlib, traceback
os.makedirs("/tmp/cell", exist_ok=True)
os.chdir("/tmp/cell")
sys.setrecursionlimit(600)

class _Out(io.StringIO):
    def write(self, s):
        if self.tell() > 20000:
            raise RuntimeError("Your code printed too much. Check for a loop that never ends.")
        return super().write(s)

def _same(a, b):
    if a == b:
        return True
    try:
        x, y = ast.literal_eval(a), ast.literal_eval(b)
    except Exception:
        return False
    return type(x) in (int, float) and type(y) in (int, float) and abs(x - y) < 1e-9

def _tidy(s):
    return "\\n".join(l.rstrip() for l in s.rstrip().split("\\n"))

def _explain(e):
    if isinstance(e, SyntaxError):
        return {"kind": type(e).__name__, "text": e.msg or "", "line": e.lineno}
    line = None
    for f in traceback.extract_tb(e.__traceback__):
        if f.filename == "<code>":
            line = f.lineno
    if isinstance(e, StopIteration):
        return {"kind": "EOFError", "text": "input() was called more times than needed", "line": line}
    return {"kind": type(e).__name__, "text": str(e)[:200], "line": line}

def _check(code, task_json, helpers):
    task = json.loads(task_json)
    ns = {"__name__": "__main__"}
    exec(helpers, ns)
    feed = iter(task.get("stdin") or [])
    real = builtins.input
    builtins.input = lambda *a: next(feed)
    out = _Out()
    tests = []
    res = {"ok": False, "tests": tests, "out": ""}
    try:
        tree = compile(code, "<code>", "exec")
        res["parsed"] = True
        with contextlib.redirect_stdout(out):
            exec(tree, ns)
            for expr, want in task.get("tests") or []:
                try:
                    got = repr(eval(expr, ns))
                except Exception as e:
                    tests.append({"expr": expr, "want": want, "ok": False, "error": _explain(e)})
                    break
                ok = _same(got, want)
                tests.append({"expr": expr, "want": want, "got": got[:300], "ok": ok})
                if not ok:
                    break
        res["out"] = _tidy(out.getvalue())[:1500]
        if task.get("out") is not None:
            res["ok"] = res["out"] == _tidy(task["out"])
        else:
            res["ok"] = bool(tests) and all(t["ok"] for t in tests)
    except BaseException as e:
        res["out"] = _tidy(out.getvalue())[:1500]
        res["error"] = _explain(e)
    finally:
        builtins.input = real
    return json.dumps(res)
_check
`;

self.onmessage = async ({ data }) => {
  if (data.type === "init") {
    try {
      const { loadPyodide } = await import(`${data.base}pyodide.mjs`);
      const [py, helpers] = await Promise.all([
        loadPyodide({ indexURL: data.base }),
        fetch("/hackers/helpers.py").then((r) => {
          if (!r.ok) throw new Error("helpers missing");
          return r.text();
        }),
      ]);
      const fn = py.runPython(HARNESS);
      check = (code, task) => JSON.parse(fn(code, JSON.stringify(task), helpers));
      check("1", { tests: [["1", "1"]] });
      self.postMessage({ type: "ready" });
    } catch (e) {
      self.postMessage({ type: "fail", text: String(e) });
    }
  } else if (data.type === "check") {
    let result;
    try {
      result = check(data.code, data.task);
    } catch (e) {
      result = { ok: false, tests: [], out: "", error: { kind: "Error", text: String(e).slice(-200), line: null } };
    }
    self.postMessage({ type: "result", id: data.id, result });
  }
};
