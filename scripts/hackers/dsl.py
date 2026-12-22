"""Small helpers used by levels_*.py. Answers are worked out by running the code, never typed by hand."""
LEVELS = []

def O(code, *wrong, why):  # what does this print?
    return dict(k="mcq", q="What does this print?", code=code, wrong=list(wrong), why=why, run=True)

def Q(q, right, *wrong, why, code=None):
    return dict(k="mcq", q=q, code=code, right=right, wrong=list(wrong), why=why)

def P(task, sol, need=(), stdin=(), start=""):  # compare what the program prints
    return dict(k="code", mode="out", task=task, sol=sol.strip("\n"), need=list(need), stdin=list(stdin), start=start)

def F(task, sol, *tests, start=None, need=()):  # call the learner's code
    sol = sol.strip("\n")
    if start is None:
        out = []
        for line in sol.split("\n"):
            out.append(line)
            if line.rstrip().endswith(":") and line.split(" ")[0] in ("def", "class", "async", "@"):
                break
        start = "\n".join(out) + "\n    "
    return dict(k="code", mode="call", task=task, sol=sol, tests=list(tests), start=start, need=list(need))

def L(title, lesson, *tasks):
    LEVELS.append(dict(title=title, lesson=lesson, tasks=list(tasks)))
