"""Speaks the AI Fundamentals videos in English and Hindi with the open Kokoro voices. Each video is 15 to 20 seconds, as long as its words need.
Needs: pip install kokoro-onnx soundfile, and the two model files from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0).
Run: python3 scripts/ai-course/voice.py MODEL_FOLDER OUT_FOLDER"""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
k = Kokoro(f"{M}/kokoro-v1.0.fp16.onnx", f"{M}/voices-v1.0.bin")
# English words inside Hindi sentences, written the way they sound
SAY = dict(ai="ए आई", apps="ऐप्स", bank="बैंक", bias="बायस", by="बाय", chance="चांस", chatbot="चैटबॉट", code="कोड", context="कॉन्टेक्स्ट", data="डेटा", deep="डीप", dots="डॉट्स", draft="ड्राफ़्ट", email="ईमेल", error="एरर", examples="एग्ज़ाम्पल्स", fan="फ़ैन", features="फ़ीचर्स", format="फ़ॉर्मेट", generative="जेनरेटिव", groups="ग्रुप्स", hallucination="हैलुसिनेशन", label="लेबल", language="लैंग्वेज", layers="लेयर्स", learning="लर्निंग", line="लाइन", link="लिंक", machine="मशीन", maps="मैप्स", model="मॉडल", models="मॉडल्स", narrow="नैरो", network="नेटवर्क", neural="न्यूरल", noise="नॉइज़", overfitting="ओवरफ़िटिंग", password="पासवर्ड", pattern="पैटर्न", phone="फ़ोन", picture="पिक्चर", price="प्राइस", private="प्राइवेट", program="प्रोग्राम", reinforcement="रीइन्फ़ोर्समेंट", reward="रिवॉर्ड", rooms="रूम्स", row="रो", rules="रूल्स", score="स्कोर", signal="सिग्नल", size="साइज़", skill="स्किल", source="सोर्स", spam="स्पैम", step="स्टेप", supervised="सुपरवाइज़्ड", test="टेस्ट", text="टेक्स्ट", token="टोकन", tokens="टोकन्स", traffic="ट्रैफ़िक", training="ट्रेनिंग", units="यूनिट्स", unsupervised="अनसुपरवाइज़्ड", weight="वेट", weights="वेट्स")
def words(t, l):
    if l == "en": return re.sub(r"\bAI\b", "A.I.", t).replace("A.I..", "A.I.")
    return re.sub(r"[A-Za-z]+", lambda m: SAY[m[0].lower()], t).replace(". ", "। ")
VOICE = {"en": ("af_heart", "en-us"), "hi": ("hf_alpha", "hi")}
SR = 24000; INTRO, TAIL, ROOM, LOW, HIGH = 1.0, 0.8, 0.4, 15.0, 20.0
film = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "film.json"))); plan = {}
def speak(t, l, sp):
    a, _ = k.create(words(t, l), voice=VOICE[l][0], speed=sp, lang=VOICE[l][1])
    loud = np.where(np.abs(a) > 0.012)[0]; return a[max(0, loud[0] - 500): loud[-1] + 1800]
for c in film:
    for i, l in enumerate(("en", "hi")):
        says = [s["say"][i] for s in c["steps"]]; n = len(says); sp = 1.0; most = HIGH - INTRO - TAIL - ROOM * (n - 1)
        clips = [speak(t, l, sp) for t in says]; total = sum(map(len, clips)) / SR
        for _ in range(3):
            if total <= most: break
            sp = min(1.3, sp * total / most * 1.015); clips = [speak(t, l, sp) for t in says]; total = sum(map(len, clips)) / SR
        long = min(HIGH, max(LOW, round((INTRO + total + ROOM * (n - 1) + TAIL) * 2 + .49) / 2))
        gap = (long - INTRO - TAIL - total) / max(1, n - 1); at = INTRO; track = np.zeros(int(SR * long), np.float32); starts = []
        for a in clips:
            starts.append(round(at, 3)); p = int(at * SR); e = min(len(track), p + len(a)); track[p:e] += a[: e - p]; at += len(a) / SR + gap
        rms = np.sqrt(np.mean(track[np.abs(track) > .01] ** 2)); track = np.clip(track * (0.13 / rms), -.97, .97)
        sf.write(f"{OUT}/{c['slug']}.{l}.wav", track, SR); plan[f"{c['slug']}.{l}"] = dict(starts=starts, long=long, speed=round(sp, 2))
        print(c["n"], l, "speed", round(sp, 2), "voice", round(total, 1), "video", long, starts, flush=True)
json.dump(plan, open(f"{OUT}/plan.json", "w"))
# How long each video is, for the website and for Google.
json.dump({k: v["long"] for k, v in plan.items()}, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../src/lib/ai-course/seconds.json"), "w"), separators=(",", ":"))
