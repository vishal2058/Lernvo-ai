"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from "firebase/auth";
import { firebaseAuth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/authErrors";
import { Ico } from "@/components/front/Icons";
import { useAuth } from "@/components/AuthProvider";

type Mode = "signin" | "signup" | "reset";

export default function LoginPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Already signed in → go to the dashboard.
  useEffect(() => {
    if (loading || !user) return;
    // Go back to the page that asked for the login. Only addresses on this site are allowed.
    const next = new URLSearchParams(location.search).get("next") ?? "";
    router.replace(/^\/(?![\/\\])/.test(next) ? next : "/dashboard");
  }, [loading, user, router]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the address is only known in the browser
    if (new URLSearchParams(location.search).get("mode") === "signup") setMode("signup");
  }, []);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setNotice("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    const auth = firebaseAuth();
    try {
      if (mode === "signin") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });
      } else {
        await sendPasswordResetEmail(auth, email.trim());
        setNotice("If an account exists for this email, a reset link is on its way. Check your inbox and spam folder.");
      }
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    setError("");
    setNotice("");
    setBusy(true);
    const auth = firebaseAuth();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider);
    } catch (err) {
      const code = (err as { code?: string })?.code;
      // Popups can be blocked (e.g. inside an installed app) — fall back to a full-page redirect.
      if (code === "auth/popup-blocked" || code === "auth/operation-not-supported-in-this-environment") {
        await signInWithRedirect(auth, provider);
        return;
      }
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  const title =
    mode === "signin" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password";
  const subtitle =
    mode === "signin"
      ? "Log in to continue learning with Lernvo AI."
      : mode === "signup"
        ? "Start learning smarter with Lernvo AI."
        : "Enter your email and we'll send you a reset link.";

  return (
    <div className="wk-wrap wk-enter">
      <div className="wk-enter-side">
        <h2>
          Learn AI and coding, <em>one small step a day.</em>
        </h2>
        <Image src="/front/articles/how-to-learn-ai-roadmap.webp" alt="" width={1600} height={900} sizes="(max-width: 960px) 1px, 620px" />
        <ul>
          <li>
            <Ico name="play" /> Free Python course in Hindi and English
          </li>
          <li>
            <Ico name="layers" /> Your progress, saved
          </li>
          <li>
            <Ico name="cap" /> A certificate when you finish
          </li>
        </ul>
      </div>

      <div className="wk-card wk-enter-box">
        <h1>{title}</h1>
        <p>{subtitle}</p>

        {mode !== "reset" && (
          <>
            <button type="button" onClick={handleGoogle} disabled={busy} className="wk-google">
              <GoogleIcon />
              Continue with Google
            </button>
            <p className="wk-or">or use your email</p>
          </>
        )}

        <form onSubmit={handleSubmit} className={mode === "reset" ? "alone" : undefined}>
          {mode === "signup" && (
            <div>
              <label htmlFor="login-name" className="wk-enter-label">
                Name
              </label>
              <input id="login-name" type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="wk-enter-label">
              Email
            </label>
            <input id="login-email" type="email" required autoComplete="email" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>

          {mode !== "reset" && (
            <div>
              {/* The button is beside the label, not inside it: a tap on "Password" must go to the box. */}
              <div className="wk-enter-label">
                <label htmlFor="login-password">Password</label>
                {mode === "signin" && (
                  <button type="button" onClick={() => switchMode("reset")} className="wk-link">
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="wk-pass">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                />
                <button type="button" onClick={() => setShowPassword((s) => !s)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="wk-enter-say bad">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="wk-enter-say good">
              {notice}
            </p>
          )}

          <button type="submit" disabled={busy} className="wk-btn full">
            {busy ? "Please wait…" : mode === "signin" ? "Log in" : mode === "signup" ? "Create account" : "Send reset link"}
          </button>
        </form>

        <p className="wk-enter-end">
          {mode === "signin" ? "New to Lernvo AI? " : mode === "signup" ? "Already have an account? " : ""}
          <button type="button" onClick={() => switchMode(mode === "signin" ? "signup" : "signin")} className="wk-link">
            {mode === "signin" ? "Create an account" : mode === "signup" ? "Log in" : "Back to log in"}
          </button>
        </p>
        <p className="wk-enter-end">
          See what we save on our <Link href="/privacy">Privacy page</Link>.
        </p>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
