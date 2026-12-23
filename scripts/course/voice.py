"""Speaks the video narration in English and Hindi with the open Kokoro voices.
Needs: pip install kokoro-onnx soundfile, and the two model files from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0).
Run: python3 scripts/course/voice.py MODEL_FOLDER OUT_FOLDER"""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, OUT = sys.argv[1:3]; os.makedirs(OUT, exist_ok=True)
k = Kokoro(f"{M}/kokoro-v1.0.fp16.onnx", f"{M}/voices-v1.0.bin")
# English words inside Hindi sentences, written the way they sound
SAY = dict(animal="एनिमल", append="अपेंड", bool="बूल", brackets="ब्रैकेट्स", cat="कैट", **{"class": "क्लास", "def": "डेफ", "else": "एल्स", "for": "फ़ॉर", "if": "इफ़", "import": "इम्पोर्ट", "return": "रिटर्न", "try": "ट्राय", "while": "व्हाइल", "with": "विथ", "yield": "यील्ड", "except": "एक्सेप्ट"},
 code="कोड", crash="क्रैश", data="डेटा", default="डिफ़ॉल्ट", dictionary="डिक्शनरी", dog="डॉग", dot="डॉट", eat="ईट", elif_="", f="एफ़", false="फ़ॉल्स", file="फ़ाइल", float="फ़्लोट", function="फ़ंक्शन", index="इंडेक्स", init="इनिट", input="इनपुट", int="इंट", item="आइटम", items="आइटम्स", key="की", line="लाइन", list="लिस्ट", lock="लॉक", loop="लूप", machine="मशीन", memory="मेमोरी", message="मैसेज", method="मेथड", module="मॉड्यूल", n="एन", next="नेक्स्ट", number="नंबर", numbers="नंबर्स", object="ऑब्जेक्ट", one="वन", operators="ऑपरेटर्स", parameter="पैरामीटर", percent="परसेंट", position="पोज़ीशन", print="प्रिंट", program="प्रोग्राम", python="पाइथन", quotes="कोट्स", range="रेंज", self="सेल्फ़", set="सेट", slash="स्लैश", slice="स्लाइस", square="स्क्वेयर", step="स्टेप", string="स्ट्रिंग", text="टेक्स्ट", true="ट्रू", tuple="टपल", two="टू", type="टाइप", user="यूज़र", value="वैल्यू", values="वैल्यूज़", variable="वेरिएबल", variables="वेरिएबल्स", w="डब्ल्यू", zero="ज़ीरो")
SAY["elif"] = "एल्स इफ़"
def words(t, l):
    if l == "en": return t.replace("Elif", "Else if").replace("Def ", "Deff ").replace("Init ", "In-it ").replace("Tuple", "Tupple").replace("tuple", "tupple")
    t = re.sub(r"[A-Za-z]+", lambda m: SAY[m[0].lower()], t)
    return t.replace(". ", "। ")
VOICE = {"en": ("af_heart", "en-us"), "hi": ("hf_alpha", "hi")}
SR = 24000; LEN, INTRO, TAIL, ROOM = 15.0, 0.95, 0.55, 0.22
film = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "film.json"))); plan = {}
def speak(t, l, sp):
    a, _ = k.create(words(t, l), voice=VOICE[l][0], speed=sp, lang=VOICE[l][1])
    loud = np.where(np.abs(a) > 0.012)[0]; return a[max(0, loud[0] - 500): loud[-1] + 1800]
for c in film:
    for i, l in enumerate(("en", "hi")):
        says = [s["say"][i] for s in c["steps"]]; free = LEN - INTRO - TAIL - ROOM * 2; sp = 1.0
        clips = [speak(t, l, sp) for t in says]; total = sum(map(len, clips)) / SR
        for _ in range(3):
            if total <= free: break
            sp = min(1.4, sp * total / free * 1.015); clips = [speak(t, l, sp) for t in says]; total = sum(map(len, clips)) / SR
        gap = ROOM + max(0, free - total) / 3; at = INTRO; track = np.zeros(int(SR * LEN), np.float32); starts = []
        for a in clips:
            starts.append(round(at, 3)); p = int(at * SR); e = min(len(track), p + len(a)); track[p:e] += a[: e - p]; at += len(a) / SR + gap
        rms = np.sqrt(np.mean(track[np.abs(track) > .01] ** 2)); track = np.clip(track * (0.13 / rms), -.97, .97)
        sf.write(f"{OUT}/{c['slug']}.{l}.wav", track, SR); plan[f"{c['slug']}.{l}"] = dict(starts=starts, speed=round(sp, 2), voice=round(total, 2))
        print(c["n"], l, "speed", round(sp, 2), "voice", round(total, 1), "s", "" if total <= free + .3 else "TOO LONG", flush=True)
json.dump(plan, open(f"{OUT}/plan.json", "w"))
