# Lernvo AI

**[Lernvo AI](https://www.lernvoai.com)** (LernvoAI) is an AI education company in Pune, India. It teaches [hands-on AI workshops for colleges](https://www.lernvoai.com/workshops) and a [free Python course in Hindi and English](https://www.lernvoai.com/courses/python).

This repo holds the website, an installable Progressive Web App (PWA).

## Tech stack

- **Next.js** (App Router) with TypeScript
- **Tailwind CSS** for styling
- **PWA**: web app manifest (`src/app/manifest.ts`), service worker (`public/sw.js`) and offline page (`public/offline.html`)
- **Firebase** (Auth, Firestore, Storage) as the backend. The client setup is in `src/lib/firebase.ts`.
- **Vercel** for hosting

## Getting started

```bash
npm install
cp .env.example .env.local   # then fill in your Firebase web config
npm run dev
```

Open http://localhost:3000.

The service worker only registers in production builds. To test the PWA locally:

```bash
npm run build
npm start
```

## Firebase setup

1. Create a project at https://console.firebase.google.com
2. Add a **Web app** under Project settings and copy its config.
3. Put the values in `.env.local`, and also in Vercel under **Project → Settings → Environment Variables**. The variable names are in `.env.example`.

## Website content in Firebase

What you publish in the admin panel is saved in Firestore, in the collection `website`, and shows on the website within seconds. Nothing is saved in GitHub and no new build is needed. The database must have the rules in [firestore.rules](firestore.rules) (Firebase console, Firestore, Rules). While the database is open to everyone, the website ignores it.

The files in `content/` are only the starting text. Once a part, such as the blog, is published from the panel, changes to its file no longer show.

## Google Drive storage

Requests, certificates, students and visits are kept in a Google Sheet in the owner's Drive (or in Firestore when `FIREBASE_SERVICE_ACCOUNT` is set). Photos uploaded in the admin panel are kept in the owner's Google Drive and shown at `/media/...`. One-time setup: [google-drive/README.md](google-drive/README.md). Photos are never saved in GitHub: until Drive is connected, uploading shows an error.

## Project structure

```
src/
  app/
    layout.tsx        # Root layout, metadata, service worker registration
    page.tsx          # Home page
    manifest.ts       # PWA manifest
    globals.css       # Theme and animations
  components/         # Client components
  lib/firebase.ts     # Firebase client
public/
  sw.js               # Service worker
  offline.html        # Shown when offline
  icon-*.png          # App icons
```

## Courses and learner progress

- `content/courses.json`: the starting course list (17 courses). Once Courses are published from the admin panel, change them there.
- `src/lib/pythonQuiz.ts`: practice questions for Python, AI, data and quantum.
- `src/components/dashboard/nextStep.ts`: decides the next step a student sees. `data.ts` beside it holds the menu, the recommended order and the trending courses.
- `src/lib/study.ts`: saved courses, XP, streak, focus time, tasks and notes. Kept in the browser, separately for each account.

## Lernvo Arcade

Mini-games for signed-in users, linked from the dashboard:

- `/play`: **Lernvo Racer**, a neon car racing game (`src/components/game/`)
- `/play/sniper`: **Drone Sniper AR** (`src/components/sniper/`). The phone camera is the background and the
  gyroscope aims a 3D sniper rifle (three.js), so drones stay pinned to the real room. Modes:
  - *Drone Strike*: endless waves; hit the glowing core for ×2 points
  - *Friend Tag*: 60 seconds; MediaPipe face tracking scores eye shots (150), nose shots (100) and headshots (75)
  - *Mayhem*: both at once for 120 seconds

  Camera and motion sensors need HTTPS (Vercel is fine). Face tracking downloads its WASM from jsDelivr and its
  model from Google's MediaPipe storage the first time a face mode starts. Desktop players can click to lock the
  mouse, then use Space to fire, E to scope, R to reload and P to pause.

## Hackers Lobby

`/play/hackers`: a 3D prison escape that teaches Python in 100 levels, with 2 multiple-choice and 2 coding tasks each.

- Questions: `scripts/hackers/levels_*.py`. After a change run `python3 scripts/hackers/build.py`. It runs every
  question to work out the answers and writes `src/components/hackers/levels.json`.
- Characters are sculpted in code: `scripts/hackers/models/sculpt.py` writes `public/hackers/models/*.bin`
  (needs `pip install numpy scikit-image fast-simplification`). The ten places are in `worlds.ts`, giant creatures in
  `creatures.ts`, weapons in `effects.ts`.
- Learners' code runs as real Python (Pyodide) in a web worker, `public/hackers/worker.js`. `npm run build` copies the
  runtime from `node_modules` into `public/python`.
- `game.ts` holds the rules, `scene.ts` and `characters.ts` the 3D world, `gore.ts` the blood, claw marks and
  final colours, `sound.ts` the music and sound effects. The time for a round is set in `timeFor` in `levels.ts`.
- Levels 1 to 3 are open to everyone. The rest need an account. Progress is kept in the browser, per account.

## Dashboard banner

The laptop in `public/dashboard/studio.webp` is rendered by `scripts/dashboard/laptop.py` (Blender, `pip install bpy`). Its screen is
live: `training.ts` trains a small neural network in the browser and draws it, and `Hero.tsx` lays it on the display. If you
render the laptop again, copy the `CORNERS` it prints into `Hero.tsx`.

## Deploying

Pushes to `main` deploy automatically once the repo is imported into Vercel.

## Python course

`/courses/python` (English) and `/hi/courses/python` (Hindi): 21 chapters, each with a 15-second video, a mind map, theory and 10 questions, then a final test and a certificate. Chapters 1 to 3 are open; the rest need an account.

- Text and questions: `scripts/course/ch*.py`. After a change run `python3 scripts/course/build.py`. It runs every example and every "what does this print" question in real Python and stops if an answer is wrong.
- Videos: `scripts/course/voice.py` speaks the text and `scripts/course/film.mjs` films `stage.html` into `public/course/python/video`.
- Progress and the certificate are kept in the learner's browser, separately for each account (`src/lib/study.ts`).

## AI Fundamentals course

`/courses/ai-fundamentals` (English) and `/hi/courses/ai-fundamentals` (Hindi): 12 chapters, each with an animated video of 15 to 20 seconds, notes, a mind map and 10 questions, then a final test (9 of 12) and a certificate.

- Text and questions: `scripts/ai-course/ch*.py`. After a change run `python3 scripts/ai-course/build.py`.
- Videos: `scripts/ai-course/voice.py` speaks the text, `stage.html` holds the animations, and `film.mjs` films them into `public/course/ai-fundamentals/video`.
- `src/lib/lesson-courses.ts` lists every course that has lessons. Pages, progress, tests, certificates and the dashboard read from it.

## Prompt Engineering course, and every course after it

`/courses/prompt-engineering` (English) and `/hi/courses/prompt-engineering` (Hindi): 12 chapters, each with an animated 1080p video of 30 to 55 seconds, notes, a mind map and 10 questions, then a final test (9 of 12) and a certificate.

New courses share one kit in `scripts/lessons`, with a folder for each course:

- `<course>/ch*.py`: text, narration and questions in both languages. `<course>/scenes.js`: five drawn scenes for each chapter. `kit.js`: the shared drawing tools.
- `python3 scripts/lessons/build.py <course>` checks the text and writes the website's files.
- `python3 scripts/lessons/voice.py <course> MODEL_FOLDER AUDIO_FOLDER` speaks it, one sentence at a time. `say-hi.json` holds how English words sound in Hindi.
- `node scripts/lessons/film.mjs <course> AUDIO_FOLDER --stills` saves test pictures and lists text that does not fit. Without `--stills` it films the videos.
- Then add the course to `src/lib/lesson-courses.ts`. TypeScript shows every other place that needs it. Pages are in `src/app/courses/<course>` and `src/app/hi/courses/<course>`.
