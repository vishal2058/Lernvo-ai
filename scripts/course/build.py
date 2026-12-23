"""Checks the course by running every example in real Python, then writes the files the website reads.
Run: python3 scripts/course/build.py"""
import hashlib, io, json, os, random, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import dsl, ch01_07, ch08_14, ch15_21
ROOT = os.path.join(HERE, "../.."); FREE = 3
LANGS = ("en", "hi")
bad = []

def run(code, inp=""):
    with tempfile.TemporaryDirectory() as d:
        r = subprocess.run([sys.executable, "-I", "-c", code], input=inp, capture_output=True, text=True, timeout=10, cwd=d)
    err = r.stderr.strip().split("\n")[-1].split(":")[0] if r.returncode else ""
    return r.stdout.rstrip("\n"), err
def tr(x, l): return x[LANGS.index(l)] if isinstance(x, tuple) else x
def check(ok, *msg):
    if not ok: bad.append(" ".join(map(str, msg)))

NOTHING = ("Nothing", "कुछ नहीं"); ERROR = ("Error", "Error"); NOERR = ("No error", "कोई error नहीं")
FIX = {"Nothing": NOTHING, "Error": ERROR, "No error": NOERR}
out = {l: [] for l in LANGS}; film = []
for n, c in enumerate(dsl.CHAPTERS, 1):
    s = c["slug"]; check(len(c["mcq"]) == 10, s, "needs 10 questions, has", len(c["mcq"])); check(len(c["secs"]) == 4, s, "sections")
    code_out, err = run(c["code"], c.get("inp", "")); check(not err, s, "video code fails", err)
    if c.get("inp"):  # show what a screen shows: the question and the typed answer
        code_out = "Name? Asha\nAge? 18\nAsha 19"
    lines = code_out.split("\n")
    for st in c["steps"]: check(st["out"] <= len(lines), s, "too many output lines", st["out"], len(lines))
    check(c["steps"][-1]["out"] == len(lines), s, "video must end with all output", c["steps"][-1]["out"], len(lines))
    check(max(map(len, c["code"].split("\n"))) <= 40, s, "video line too long")
    secs = []
    for x in c["secs"]:
        o, err = run(x["code"], x["inp"]); check(not err, s, "example fails:", tr(x["head"], "en"), err); secs.append(o)
    _, err = run(c["tryit"]); check(not err, s, "tryit fails", err)
    qs = []
    for i, q in enumerate(c["mcq"]):
        right, opts = q["right"], [q["right"], *q["wrong"]]
        if q["q"] is dsl.P: o, err = run(q["code"]); check(not err and o == right, s, f"Q{i+1}", repr(o), err, "but answer is", repr(right))
        if q["q"] is dsl.E: _, err = run(q["code"]); check(err == right, s, f"Q{i+1} error is", err, "not", right)
        check(len({json.dumps(o) for o in opts}) == 4, s, f"Q{i+1} options repeat")
        order = list(range(4)); random.Random(f"{s}{i}").shuffle(order)
        qs.append((q, [FIX.get(o, o) if isinstance(o, str) else o for o in (opts[k] for k in order)], order.index(0)))
    for l in LANGS:
        T = lambda x: tr(x, l)
        out[l].append(dict(n=n, slug=s, title=T(c["title"]), goal=T(c["goal"]), why=T(c["why"]), like=T(c["like"]),
            code=c["code"], out=code_out, say=[T(st["say"]) for st in c["steps"]],
            syntax=dict(line=c["syntax"][0], parts=[dict(t=p[0], d=p[1 + LANGS.index(l)]) for p in c["syntax"][1]]),
            map=[dict(t=T(b[0]), items=[T(i) for i in b[1]]) for b in c["map"]],
            secs=[dict(head=T(x["head"]), text=T(x["text"]), code=x["code"], out=o) for x, o in zip(c["secs"], secs)],
            mistakes=[dict(bad=m[0], good=m[1], why=T(m[2])) for m in c["mistakes"]], tryit=c["tryit"],
            mcq=[dict(q=T(q["q"]), code=q["code"], options=[T(o) for o in opts], a=a, why=T(q["why"])) for q, opts, a in qs]))
    film.append(dict(n=n, slug=s, title=c["title"], code=c["code"], out=lines, steps=c["steps"]))
if bad: print("\n".join(bad)); sys.exit(f"{len(bad)} problems")
print(len(film), "chapters,", sum(len(c["mcq"]) for c in out["en"]), "questions checked")

lib = os.path.join(ROOT, "src/lib/python-course"); pub = os.path.join(ROOT, "public/course/python")
os.makedirs(lib, exist_ok=True); os.makedirs(pub, exist_ok=True)
w = lambda p, d: open(p, "w").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
for l in LANGS:
    # free chapters are complete pages; the others show their first part and load the rest after sign-up
    w(os.path.join(lib, f"{l}.json"), [c if c["n"] <= FREE else {**c, "secs": c["secs"][:1], "mistakes": [], "tryit": "", "mcq": []} for c in out[l]])
    for c in out[l]:
        if c["n"] > FREE: w(os.path.join(pub, f"{c['slug']}.{l}.json"), {k: c[k] for k in ("secs", "mistakes", "tryit", "mcq")})
    # the final test: one or two questions from every chapter are picked in the browser
    w(os.path.join(pub, f"final.{l}.json"), [c["mcq"][4:] for c in out[l]])
w(os.path.join(HERE, "film.json"), film)
