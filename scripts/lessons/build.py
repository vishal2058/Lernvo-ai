"""Checks a course and writes the files the website reads. Run: python3 scripts/lessons/build.py prompt-engineering"""
import importlib, json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__)); COURSE = sys.argv[1]; HOME = os.path.join(HERE, COURSE); sys.path[:0] = [HERE, HOME]
import dsl
INFO = json.load(open(f"{HOME}/course.json"))
for m in INFO["chapters"]: importlib.import_module(m)
ROOT = os.path.join(HERE, "../.."); FREE = 3; LANGS = ("en", "hi"); bad = []
def tr(x, l): return x[LANGS.index(l)] if isinstance(x, tuple) else x
def check(ok, *m):
    if not ok: bad.append(" ".join(map(str, m)))
def pairs(x, at):  # every text for people exists in both languages, and the English one is English
    if isinstance(x, tuple) and len(x) == 2 and all(isinstance(i, str) for i in x):
        check(x[0].strip() and x[1].strip(), at, "empty text")
        check(not re.search("[\u0900-\u097f]", x[0]), at, "Hindi inside English:", x[0][:50])
    elif isinstance(x, dict): [pairs(v, f"{at}.{k}") for k, v in x.items()]
    elif isinstance(x, (list, tuple)): [pairs(v, at) for v in x]
out = {l: [] for l in LANGS}; film = []; longest = {l: 0 for l in LANGS}
for n, c in enumerate(dsl.CHAPTERS, 1):
    s = c["slug"]; pairs(c, s)
    check(len(c["mcq"]) == 10, s, "questions", len(c["mcq"])); check(len(c["secs"]) == 4, s, "sections"); check(len(c["keys"]) == 3, s, "keys"); check(len(c["say"]) == 5, s, "say"); check(len(c["map"]) == 4, s, "map")
    for i, x in enumerate(c["say"]): check(x[0].count("|") == x[1].count("|"), s, "scene", i + 1, "has a different number of sentences in Hindi")
    qs = []
    for i, q in enumerate(c["mcq"]):
        opts = [q["right"], *q["wrong"]]
        for l in LANGS:
            check(len({tr(o, l) for o in opts}) == 4, s, f"Q{i+1} options repeat", l)
            longest[l] += len(tr(opts[0], l)) > 1.25 * max(len(tr(o, l)) for o in opts[1:])
        order = list(range(4)); random.Random(f"{s}{i}").shuffle(order); qs.append((q, [opts[k] for k in order], order.index(0)))
    for l in LANGS:
        T = lambda x: tr(x, l)
        out[l].append(dict(n=n, slug=s, title=T(c["title"]), goal=T(c["goal"]), why=T(c["why"]), like=T(c["like"]), say=[T(x).replace("|", " ") for x in c["say"]],
            map=[dict(t=T(b[0]), items=[T(i) for i in b[1]]) for b in c["map"]], keys=[T(k) for k in c["keys"]],
            secs=[dict(head=T(x["head"]), text=T(x["text"]), ex=T(x["ex"])) for x in c["secs"]],
            mistakes=[dict(bad=T(m[0]), good=T(m[1]), why=T(m[2])) for m in c["mistakes"]], tryit=T(c["todo"]),
            mcq=[dict(q=T(q["q"]), code="", options=[T(o) for o in opts], a=a, why=T(q["why"])) for q, opts, a in qs]))
    film.append(dict(n=n, slug=s, title=c["title"], steps=[[x[0].split("|"), x[1].split("|")] for x in c["say"]]))
if bad: print("\n".join(bad)); sys.exit(f"{len(bad)} problems")
print(len(film), "chapters,", sum(len(c["mcq"]) for c in out["en"]), "questions,", {l: sum(len(json.dumps(c, ensure_ascii=False).split()) for c in out[l]) for l in LANGS}, "words; right answer clearly the longest:", longest)
lib = os.path.join(ROOT, "src/lib/lessons", COURSE); pub = os.path.join(ROOT, "public/course", COURSE); os.makedirs(lib, exist_ok=True); os.makedirs(pub, exist_ok=True)
w = lambda p, d: open(p, "w").write(json.dumps(d, ensure_ascii=False, separators=(",", ":")))
for l in LANGS:
    # free chapters are complete pages; the others show their first part and load the rest after sign-up
    w(f"{lib}/{l}.json", [c if c["n"] <= FREE else {**c, "secs": c["secs"][:1], "mistakes": [], "tryit": "", "mcq": []} for c in out[l]])
    for c in out[l]:
        if c["n"] > FREE: w(f"{pub}/{c['slug']}.{l}.json", {k: c[k] for k in ("secs", "mistakes", "tryit", "mcq")})
    w(f"{pub}/final.{l}.json", [c["mcq"][4:] for c in out[l]])
w(f"{HOME}/film.json", film)
