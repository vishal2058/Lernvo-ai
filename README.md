# Lernvo AI

Learn smarter with an AI that adapts to you. This repo holds the Lernvo AI website. It's an installable Progressive Web App (PWA) and currently shows an animated "Coming soon" page.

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

## Project structure

```
src/
  app/
    layout.tsx        # Root layout, metadata, service worker registration
    page.tsx          # Coming soon landing page
    manifest.ts       # PWA manifest
    globals.css       # Theme and animations
  components/         # Client components
  lib/firebase.ts     # Firebase client
public/
  sw.js               # Service worker
  offline.html        # Shown when offline
  icon-*.png          # App icons
```

## Deploying

Pushes to `main` deploy automatically once the repo is imported into Vercel.
