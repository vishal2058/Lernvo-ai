"""Checks every question by running it, then writes src/components/hackers/levels.json.
Run: python3 scripts/hackers/build.py"""
import contextlib, io, json, os, random, re, sys, tempfile, builtins
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
from dsl import LEVELS
import levels_1, levels_2, levels_3, levels_4  # noqa: F401
root = os.path.join(here, "..", "..")
helpers = open(os.path.join(root, "public/hackers/helpers.py")).read()
os.chdir(tempfile.mkdtemp())

def run(code, stdin=(), tests=None):
    ns = {"__name__": "__main__"}
    lines = iter(stdin); real = builtins.input; builtins.input = lambda *a: next(lines)
    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out):
            exec(helpers, ns); exec(code, ns)
            vals = [repr(eval(t, ns)) for t in tests or []]
    finally:
        builtins.input = real
    return out.getvalue().rstrip(), vals

def has(need, code):
    return all(any(alt in code for alt in (n.split("|") if "|" in n and len(n) > 3 else [n])) for n in need)

bad = []; out = []
for i, lv in enumerate(LEVELS, 1):
    tasks = []
    for t in lv["tasks"]:
        where = f"level {i} {lv['title']}"
        if t["k"] == "mcq":
            right = t.get("right")
            if t.get("run"):
                right = run(t["code"])[0]
                if right == "": bad.append(f"{where}: prints nothing")
            opts = [right] + t["wrong"]
            if len(set(opts)) != 4: bad.append(f"{where}: options clash {opts}")
            random.Random(f"{i}{t['q']}{t['code']}").shuffle(opts)
            tasks.append(dict(k="mcq", q=t["q"], code=t["code"], options=opts, a=opts.index(right), why=t["why"]))
        else:
            if not has(t["need"], t["sol"]): bad.append(f"{where}: solution misses {t['need']}")
            d = dict(k="code", task=t["task"], start=t["start"], sol=t["sol"], need=t["need"])
            if t["mode"] == "out":
                d["out"] = run(t["sol"], t["stdin"])[0]
                if t["stdin"]: d["stdin"] = t["stdin"]
                if not d["out"]: bad.append(f"{where}: no output")
            else:
                vals = run(t["sol"], tests=t["tests"])[1]
                if " at 0x" in "".join(vals): bad.append(f"{where}: unstable {vals}")
                d["tests"] = [[e, v] for e, v in zip(t["tests"], vals)]
            # the starting code must not already pass
            try:
                o, v = run(t["start"], t["stdin"] if t["mode"] == "out" else (), t.get("tests"))
                if (t["mode"] == "out" and o == d["out"]) or (t["mode"] == "call" and v == vals): bad.append(f"{where}: starter already passes")
            except Exception: pass
            tasks.append(d)
    if [x["k"] for x in tasks] != ["mcq", "mcq", "code", "code"]: bad.append(f"level {i}: wrong mix")
    out.append(dict(title=lv["title"], lesson=lv["lesson"], tasks=tasks))
if len(out) != 100: bad.append(f"{len(out)} levels")
if bad: print("\n".join(bad)); sys.exit(1)
p = os.path.join(root, "src/components/hackers/levels.json"); os.makedirs(os.path.dirname(p), exist_ok=True)
json.dump(out, open(p, "w"), ensure_ascii=False, separators=(",", ":"))
print("ok", len(out), "levels", sum(len(l["tasks"]) for l in out), "tasks", os.path.getsize(p), "bytes")
