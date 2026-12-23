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
      ? "Sign in to continue learning with Lernvo AI."
      : mode === "signup"
        ? "Start learning smarter with Lernvo AI."
        : "Enter your email and we'll send you a reset link.";

  return (
    <main className="lg relative flex min-h-dvh flex-1 items-center justify-center overflow-hidden bg-(--lg-page) px-5 py-12 text-(--lg-ink)">
      <div className="fade-up relative z-10 w-full max-w-md">
        <Link href="/" className="mb-8 flex items-center justify-center gap-3">
          <Image src="/logo-mark.png" alt="" width={84} height={52} priority className="h-10 w-auto" />
          <span className="text-[26px] font-bold tracking-tight">Lernvo AI</span>
        </Link>

        <div className="rounded-3xl border border-(--lg-line) bg-(--lg-card) p-7 shadow-[0_30px_60px_-40px_rgba(22,90,200,0.6)] sm:p-8">
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="mt-1.5 text-sm text-(--lg-text)">{subtitle}</p>

          {mode !== "reset" && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={busy}
                className="mt-6 flex w-full items-center justify-center gap-3 rounded-xl border border-(--lg-line) bg-white px-4 py-3 text-sm font-medium text-gray-900 transition hover:bg-gray-100 disabled:opacity-60"
              >
                <GoogleIcon />
                Continue with Google
              </button>

              <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-widest text-(--lg-text)">
                <span className="h-px flex-1 bg-(--lg-line)" />
                or
                <span className="h-px flex-1 bg-(--lg-line)" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className={mode === "reset" ? "mt-6 space-y-4" : "space-y-4"}>
            {mode === "signup" && (
              <Field label="Name">
                <input
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className={inputClass}
                />
              </Field>
            )}

            <Field label="Email">
              <input
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
              />
            </Field>

            {mode !== "reset" && (
              <Field
                label="Password"
                action={
                  mode === "signin" ? (
                    <button
                      type="button"
                      onClick={() => switchMode("reset")}
                      className="text-xs text-(--lg-blue) hover:underline"
                    >
                      Forgot password?
                    </button>
                  ) : null
                }
              >
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete={mode === "signup" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
                    className={`${inputClass} pr-16`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="absolute inset-y-0 right-3 text-xs text-(--lg-text) hover:text-(--lg-ink)"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>
            )}

            {error && (
              <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-sm text-(--lg-red)">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm text-(--lg-green)">
                {notice}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-xl bg-gradient-to-r from-[#0a4bff] to-[#0080f5] px-4 py-3 text-[15px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {busy
                ? "Please wait…"
                : mode === "signin"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-(--lg-text)">
            {mode === "signin" && (
              <>
                New to Lernvo AI?{" "}
                <button onClick={() => switchMode("signup")} className="font-medium text-(--lg-blue) hover:underline">
                  Create an account
                </button>
              </>
            )}
            {mode === "signup" && (
              <>
                Already have an account?{" "}
                <button onClick={() => switchMode("signin")} className="font-medium text-(--lg-blue) hover:underline">
                  Sign in
                </button>
              </>
            )}
            {mode === "reset" && (
              <button onClick={() => switchMode("signin")} className="font-medium text-(--lg-blue) hover:underline">
                ← Back to sign in
              </button>
            )}
          </p>
          <p className="mt-3 text-center text-sm text-(--lg-text)">
            See what we save on our <Link href="/privacy" className="text-(--lg-blue) hover:underline">Privacy page</Link>.
          </p>
        </div>
      </div>
    </main>
  );
}

const inputClass =
  "w-full rounded-xl border border-(--lg-line) bg-(--lg-field) px-3.5 py-3 text-base text-(--lg-ink) placeholder:text-(--lg-text)/70 outline-none transition focus:border-(--lg-blue) focus:ring-2 focus:ring-(--lg-blue)/30";

function Field({ label, action, children }: { label: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center justify-between text-sm font-medium text-(--lg-ink)">
        {label}
        {action}
      </span>
      {children}
    </label>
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
