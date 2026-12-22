# Small tools the level tests may use. Shared by the game and by scripts/hackers/build.py.
def caught(f):
    try:
        f()
    except Exception as e:
        return type(e).__name__
    return "no error"

def tmpfile(text):
    with open("cell.txt", "w") as f:
        f.write(text)
    return "cell.txt"

def use_with(make):
    log = []
    with make(log):
        log.append("work")
    return log

def to_list(node):
    out = []
    while node:
        out.append(node.val)
        node = node.next
    return out

def drive(co):
    try:
        while True:
            co.send(None)
    except StopIteration as e:
        return e.value

async def times_ten(n):
    return n * 10

def sample_hints(b: int, a: str, c=0) -> bool:
    return True
