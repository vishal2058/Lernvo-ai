// Firebase client setup for Lernvo AI.
// Firebase web config is public by design (it identifies the project, it doesn't grant access),
// so the project's values are used as defaults. Environment variables override them if set.
// Never put server-side secrets (like AI API keys) in NEXT_PUBLIC_ variables.
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";
import { getStorage, type FirebaseStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyANvkhyX0B_RCW3M7LNQhSinAeyO6NGAtw",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "lernvo-ai-9c429.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "lernvo-ai-9c429",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "lernvo-ai-9c429.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "96141687293",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:96141687293:web:fed2d360f02a29b0260194",
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID || "G-8V578XKHMJ",
};

let app: FirebaseApp | undefined;

export function getFirebaseApp(): FirebaseApp {
  if (!app) app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

export const firebaseAuth = (): Auth => getAuth(getFirebaseApp());
export const firestore = (): Firestore => getFirestore(getFirebaseApp());
export const firebaseStorage = (): FirebaseStorage => getStorage(getFirebaseApp());
