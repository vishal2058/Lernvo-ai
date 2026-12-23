"""Words used to write a chapter. Every text is a pair: (English, Hindi)."""
CHAPTERS = []
P = ("What does this print?", "यह code क्या print करेगा?")
E = ("Which error does this give?", "इस code में कौन सी error आएगी?")

def chapter(**k): CHAPTERS.append(k)
def step(lines, out, vis, en, hi):
    """One moment of the video: highlighted lines, output lines shown, picture, and the words spoken."""
    return dict(lines=lines, out=out, vis=vis, say=(en, hi))
def sec(head, text, code="", inp=""):
    return dict(head=head, text=text, code=code.strip("\n"), inp=inp)
def Q(q, code, right, wrong, why):
    return dict(q=q, code=code.strip("\n"), right=right, wrong=wrong, why=why)
