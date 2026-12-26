"""Small helpers to write chapters. Text for people is a pair: (English, Hindi)."""
CHAPTERS = []
def chapter(**k): CHAPTERS.append(k)
def sec(head, text, ex): return dict(head=head, text=text, ex=ex)
def Q(q, right, wrong, why): return dict(q=q, right=right, wrong=wrong, why=why)
