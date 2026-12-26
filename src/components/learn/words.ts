import type { CourseId } from "@/lib/lesson-courses";
import type { Lang } from "@/lib/python-course";

const en = {
  home: "Home", courses: "Courses", python: "Python course", chapter: "Chapter", of: "of", free: "Free", locked: "Sign up", done: "Done",
  other: "हिन्दी में पढ़ें", otherShort: "हिन्दी", thisLang: "English",
  h1: "Learn Python from zero, in small steps",
  intro: "21 short chapters. In each one you watch a 15-second video, read a simple explanation, and answer 10 questions. Finish them all, pass the final test, and get your certificate from Lernvo AI.",
  start: "Start chapter 1", go: "Continue chapter", all: "All chapters", freeNote: "Chapters 1 to 3 are free to open. Sign up free to open the rest.",
  how: "How each chapter works", hows: [["Watch", "A 15-second video shows the idea with real code."], ["Learn", "A mind map and simple words explain every part of the syntax."], ["Answer", "10 questions. A wrong one comes back until you get it right."]],
  certT: "Your certificate is waiting at the end", certP: "Complete all 21 chapters and get 16 of 21 right in the final test. Then download your Lernvo AI certificate with your name on it.", certB: "Final test and certificate",
  progress: "Your progress", chaptersDone: "chapters done", watch: "Watch", learn: "Learn", quiz: "10 questions",
  video: "Watch the 15-second video", transcript: "Read what the video says", watched: "Watched",
  why: "Why do we need this?", like: "Think of it like this", syntax: "The syntax, part by part", map: "Mind map", steps: "Learn it step by step", output: "Output",
  clear: "I understand this", cleared: "Clear", doubts: "Doubts cleared", mistakes: "Common mistakes", wrong: "Wrong", right: "Right", tryT: "Try it yourself", tryP: "Change the code and press Run. It is real Python, running in your browser.", run: "Run", running: "Running…", loading: "Loading Python…", nothing: "Your code printed nothing.", reset: "Start again",
  quizT: "Check yourself: 10 questions", quizP: "Take your time. If one is wrong, you will see why, and it will come back at the end.", quizGo: "Start the questions", question: "Question", yes: "Correct.", no: "Not quite.", next: "Next", again: "This one will come back.", finish: "See my result", left: "left to get right",
  chDone: "Chapter complete!", chScore: "right on the first try", nextCh: "Next chapter", redo: "Answer again", prev: "Previous", toFinal: "Go to the final test", saved: "You already finished this chapter.",
  gateT: "Sign up free to open the full course", gateP: "You have seen the start of this chapter. With a free account you get the video, all the lessons, the 10 questions, and all 21 chapters.", gateB: "Create a free account", gateL: "I already have an account", gateFree: "See the free chapters", offline: "This chapter did not load. Check your internet.", retry: "Try again",
  finalT: "Final test and certificate", finalP: "21 questions, one from each chapter. Get 16 or more right to earn your certificate. You can try as many times as you like, and the questions change.", finalLock: "Finish all 21 chapters first", finalLockP: "The final test opens when every chapter is done. You still have these to finish:", finalLogin: "Log in to take the final test. Your certificate is saved to your account on this device.", finalGo: "Start the final test", passed: "You passed!", failed: "Almost there", failedP: "You need 16 right answers. Look at the chapters below again, then try once more.", tryTest: "Take the test again", score: "Your score",
  nameT: "What name should be on the certificate?", nameP: "Write it exactly as you want it printed.", nameB: "Make my certificate", download: "Download picture", print: "Print or save as PDF", certDone: "Your certificate is ready", edit: "Correct the name", waitT: "Your certificate is being checked", waitP: "You passed the final test. Lernvo AI checks every certificate. Come back to this page soon to download it.", noT: "Your certificate is not ready", noP: "Lernvo AI could not approve it yet. You can correct your name and ask again.", goneP: "This certificate was cancelled. Write to us if you think this is a mistake.", askAgain: "Ask again",
  example: "Example", keys: "Remember this", save: "Save these notes as PDF",
  faqT: "Questions people ask", learnT: "What you will learn", menu: "All chapters",
};
const hi: typeof en = {
  home: "Home", courses: "Courses", python: "Python course", chapter: "Chapter", of: "/", free: "Free", locked: "Sign up", done: "पूरा",
  other: "Read in English", otherShort: "English", thisLang: "हिन्दी",
  h1: "Python सीखें, बिल्कुल शुरू से, छोटे कदमों में",
  intro: "21 छोटे chapters। हर एक में 15 सेकंड का video देखें, आसान भाषा में समझें, और 10 सवालों के जवाब दें। सब पूरा करें, final test पास करें, और Lernvo AI का certificate पाएँ।",
  start: "Chapter 1 शुरू करें", go: "आगे बढ़ें: chapter", all: "सारे chapters", freeNote: "Chapter 1 से 3 free खुले हैं। बाकी खोलने के लिए free sign up करें।",
  how: "हर chapter ऐसे चलता है", hows: [["देखो", "15 सेकंड का video असली code के साथ बात समझाता है।"], ["सीखो", "Mind map और आसान शब्द syntax का हर हिस्सा समझाते हैं।"], ["जवाब दो", "10 सवाल। गलत हुआ सवाल फिर आएगा, जब तक सही न हो।"]],
  certT: "अंत में आपका certificate इंतज़ार कर रहा है", certP: "सारे 21 chapters पूरे करें और final test में 21 में से 16 सही करें। फिर अपने नाम वाला Lernvo AI certificate download करें।", certB: "Final test और certificate",
  progress: "आपकी progress", chaptersDone: "chapters पूरे", watch: "देखो", learn: "सीखो", quiz: "10 सवाल",
  video: "15 सेकंड का video देखें", transcript: "Video में क्या कहा गया, पढ़ें", watched: "देख लिया",
  why: "इसकी ज़रूरत क्यों है?", like: "इसे ऐसे समझो", syntax: "Syntax का हर हिस्सा", map: "Mind map", steps: "एक-एक करके सीखें", output: "Output",
  clear: "मुझे समझ आ गया", cleared: "समझ आ गया", doubts: "Doubt clear हुए", mistakes: "आम गलतियाँ", wrong: "गलत", right: "सही", tryT: "ख़ुद करके देखें", tryP: "Code बदलें और Run दबाएँ। यह असली Python है, जो आपके browser में चलता है।", run: "Run", running: "चल रहा है…", loading: "Python load हो रहा है…", nothing: "आपके code ने कुछ print नहीं किया।", reset: "फिर से शुरू",
  quizT: "ख़ुद को परखें: 10 सवाल", quizP: "आराम से करें। गलत हुआ तो कारण दिखेगा, और वह सवाल अंत में फिर आएगा।", quizGo: "सवाल शुरू करें", question: "सवाल", yes: "सही जवाब।", no: "यह सही नहीं है।", next: "आगे", again: "यह सवाल फिर आएगा।", finish: "मेरा result देखें", left: "सही करने बाकी",
  chDone: "Chapter पूरा हुआ!", chScore: "पहली बार में सही", nextCh: "अगला chapter", redo: "फिर से जवाब दें", prev: "पिछला", toFinal: "Final test पर जाएँ", saved: "यह chapter आप पूरा कर चुके हैं।",
  gateT: "पूरा course खोलने के लिए free sign up करें", gateP: "आपने इस chapter की शुरुआत देखी। Free account से video, सारे lessons, 10 सवाल और सभी 21 chapters खुल जाएँगे।", gateB: "Free account बनाएँ", gateL: "मेरा account पहले से है", gateFree: "Free chapters देखें", offline: "यह chapter load नहीं हुआ। अपना internet देखें।", retry: "फिर कोशिश करें",
  finalT: "Final test और certificate", finalP: "21 सवाल, हर chapter से एक। Certificate के लिए 16 या ज़्यादा सही करें। जितनी बार चाहें कोशिश करें, सवाल बदलते रहेंगे।", finalLock: "पहले सभी 21 chapters पूरे करें", finalLockP: "हर chapter पूरा होने पर final test खुलेगा। ये अभी बाकी हैं:", finalLogin: "Final test के लिए log in करें। Certificate इस device पर आपके account में रहेगा।", finalGo: "Final test शुरू करें", passed: "आप पास हो गए!", failed: "बस थोड़ा सा बाकी", failedP: "16 सही जवाब चाहिए। नीचे वाले chapters फिर से देखें, फिर एक बार और कोशिश करें।", tryTest: "Test फिर से दें", score: "आपका score",
  nameT: "Certificate पर कौन सा नाम लिखें?", nameP: "नाम वैसा ही लिखें जैसा छपना चाहिए।", nameB: "मेरा certificate बनाएँ", download: "Picture download करें", print: "Print करें या PDF बनाएँ", certDone: "आपका certificate तैयार है", edit: "नाम ठीक करें", waitT: "आपका certificate check हो रहा है", waitP: "आप final test में पास हैं। Lernvo AI हर certificate को check करता है। थोड़ी देर बाद इसी page पर आकर download करें।", noT: "आपका certificate अभी तैयार नहीं है", noP: "Lernvo AI इसे अभी approve नहीं कर पाया। नाम ठीक करके फिर से भेज सकते हैं।", goneP: "यह certificate cancel कर दिया गया है। अगर यह गलती है तो हमें लिखें।", askAgain: "फिर से भेजें",
  example: "Example", keys: "याद रखें", save: "ये notes PDF में save करें",
  faqT: "लोग ये सवाल पूछते हैं", learnT: "आप क्या सीखेंगे", menu: "सारे chapters",
};

// What is different in AI Fundamentals: no code, 12 chapters, and a shorter final test.
const aiEn: Partial<typeof en> = {
  python: "AI Fundamentals",
  h1: "Understand AI from zero, no coding needed",
  intro: "12 short chapters. In each one you watch an animated video of 15 to 20 seconds, read simple notes, and answer 10 questions. Finish them all, pass the final test, and get your certificate from Lernvo AI.",
  hows: [["Watch", "A short animation shows the idea: data, training, neural networks, chatbots."], ["Learn", "Simple notes with a mind map and examples from daily life."], ["Answer", "10 questions. A wrong one comes back until you get it right."]],
  certP: "Complete all 12 chapters and get 9 of 12 right in the final test. Then download your Lernvo AI certificate with your name on it.",
  video: "Watch the short video", steps: "Notes, step by step", mistakes: "Myth or fact?", wrong: "Myth", right: "Fact", tryT: "Try it yourself",
  gateP: "You have seen the start of this chapter. With a free account you get the video, all the notes, the 10 questions, and all 12 chapters.",
  finalP: "12 questions, one from each chapter. Get 9 or more right to earn your certificate. You can try as many times as you like, and the questions change.",
  finalLock: "Finish all 12 chapters first", failedP: "You need 9 right answers. Look at the chapters below again, then try once more.",
};
const aiHi: Partial<typeof en> = {
  python: "AI Fundamentals",
  h1: "AI समझें, बिल्कुल शुरू से, बिना coding के",
  intro: "12 छोटे chapters। हर एक में 15 से 20 सेकंड का animated video देखें, आसान notes पढ़ें, और 10 सवालों के जवाब दें। सब पूरा करें, final test पास करें, और Lernvo AI का certificate पाएँ।",
  hows: [["देखो", "छोटा animation बात दिखाता है: data, training, neural network, chatbot।"], ["सीखो", "आसान notes, mind map और रोज़ की ज़िंदगी के examples।"], ["जवाब दो", "10 सवाल। गलत हुआ सवाल फिर आएगा, जब तक सही न हो।"]],
  certP: "सारे 12 chapters पूरे करें और final test में 12 में से 9 सही करें। फिर अपने नाम वाला Lernvo AI certificate download करें।",
  video: "छोटा video देखें", steps: "Notes, एक-एक करके", mistakes: "भ्रम या सच?", wrong: "भ्रम", right: "सच", tryT: "ख़ुद करके देखें",
  gateP: "आपने इस chapter की शुरुआत देखी। Free account से video, सारे notes, 10 सवाल और सभी 12 chapters खुल जाएँगे।",
  finalP: "12 सवाल, हर chapter से एक। Certificate के लिए 9 या ज़्यादा सही करें। जितनी बार चाहें कोशिश करें, सवाल बदलते रहेंगे।",
  finalLock: "पहले सभी 12 chapters पूरे करें", failedP: "9 सही जवाब चाहिए। नीचे वाले chapters फिर से देखें, फिर एक बार और कोशिश करें।",
};
// Prompt Engineering: like AI Fundamentals, with longer videos and prompts to try.
const promptEn: Partial<typeof en> = {
  ...aiEn,
  python: "Prompt Engineering",
  h1: "Write prompts that get useful answers",
  intro: "12 short chapters. In each one you watch an animated video of about 40 seconds, read simple notes, and answer 10 questions. Finish them all, pass the final test, and get your certificate from Lernvo AI.",
  hows: [["Watch", "A clear animation shows one idea with a real prompt and its answer."], ["Learn", "Simple notes with a mind map, and weak and strong prompts side by side."], ["Answer", "10 questions. A wrong one comes back until you get it right."]],
};
const promptHi: Partial<typeof en> = {
  ...aiHi,
  python: "Prompt Engineering",
  h1: "ऐसे prompt लिखें जिनसे काम का जवाब मिले",
  intro: "12 छोटे chapters। हर एक में लगभग 45 सेकंड का animated video देखें, आसान notes पढ़ें, और 10 सवालों के जवाब दें। सब पूरा करें, final test पास करें, और Lernvo AI का certificate पाएँ।",
  hows: [["देखो", "साफ़ animation एक असली prompt और उसके जवाब से बात समझाता है।"], ["सीखो", "आसान notes, mind map, और कमज़ोर व मज़बूत prompt साथ-साथ।"], ["जवाब दो", "10 सवाल। गलत हुआ सवाल फिर आएगा, जब तक सही न हो।"]],
};
export const WORDS: Record<Lang, typeof en> = { en, hi };
const AI: Record<Lang, typeof en> = { en: { ...en, ...aiEn }, hi: { ...hi, ...aiHi } };
const PROMPT: Record<Lang, typeof en> = { en: { ...en, ...promptEn }, hi: { ...hi, ...promptHi } };
const BY_COURSE: Record<CourseId, Record<Lang, typeof en>> = { python: WORDS, "ai-fundamentals": AI, "prompt-engineering": PROMPT };
export const wordsOf = (lang: Lang, course: CourseId) => BY_COURSE[course][lang];
