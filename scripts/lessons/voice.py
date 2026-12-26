"""Speaks the videos of a course in English and Hindi with the open Kokoro voices, one sentence at a time, so the film knows when each sentence starts.
Needs: pip install kokoro-onnx soundfile, and the two model files from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0).
Run: python3 scripts/lessons/voice.py prompt-engineering MODEL_FOLDER OUT_FOLDER [slug.lang ...]"""
import json, math, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
COURSE, M, OUT, *ONLY = sys.argv[1:]; HERE = os.path.dirname(os.path.abspath(__file__)); os.makedirs(OUT, exist_ok=True)
k = Kokoro(f"{M}/kokoro-v1.0.fp16.onnx", f"{M}/voices-v1.0.bin")
# English words inside Hindi sentences, written the way they sound. A new word stops the run until it is added here.
SAY = json.load(open(f"{HERE}/say-hi.json"))
EN = [(r"\bAI\b", "A.I."), (r"\bJSON\b", "Jason"), (r"\bOTP\b", "O.T.P.")]
def words(t, l):
    if l == "hi": return re.sub(r"[A-Za-z]+", lambda m: SAY[m[0].lower()], t)
    for a, b in EN: t = re.sub(a, b, t)
    return t.replace("A.I..", "A.I.")
VOICE = {"en": ("af_heart", "en-us"), "hi": ("hf_alpha", "hi")}
SR = 24000; INTRO, TAIL, SENT, BEAT = 1.9, 1.5, .38, .8
def speak(t, l):
    a, _ = k.create(words(t, l), voice=VOICE[l][0], speed=1.0, lang=VOICE[l][1])
    loud = np.where(np.abs(a) > 0.012)[0]; return a[max(0, loud[0] - 500): loud[-1] + 1800]
film = json.load(open(f"{HERE}/{COURSE}/film.json")); P = f"{OUT}/plan.json"; plan = json.load(open(P)) if os.path.exists(P) else {}
need = {w.lower() for c in film for s in c["steps"] for t in s[1] for w in re.findall("[A-Za-z]+", t)} - set(SAY)
if need: sys.exit(f"Add to say-hi.json: {sorted(need)}")
for c in film:
    for i, l in enumerate(("en", "hi")):
        key = f"{c['slug']}.{l}"
        if ONLY and key not in ONLY: continue
        at = INTRO; parts = []; beats = []
        for s in c["steps"]:
            row = []
            for j, t in enumerate(s[i]):
                a = speak(t, l); row.append([round(at, 3), round(at + len(a) / SR, 3)]); parts.append((at, a)); at += len(a) / SR + SENT
            at += BEAT - SENT; beats.append(row)
        long = math.ceil((at - BEAT + TAIL) * 2) / 2; track = np.zeros(int(SR * long), np.float32)
        for t, a in parts: p = int(t * SR); track[p:p + len(a)] += a
        rms = np.sqrt(np.mean(track[np.abs(track) > .01] ** 2)); track = np.clip(track * (0.13 / rms), -.97, .97)
        sf.write(f"{OUT}/{key}.wav", track, SR); plan[key] = dict(beats=beats, long=long); print(key, long, flush=True)
json.dump(plan, open(P, "w"))
# How long each video is, for the website and for Google.
json.dump({a: v["long"] for a, v in plan.items()}, open(f"{HERE}/../../src/lib/lessons/{COURSE}/seconds.json", "w"), separators=(",", ":"))
