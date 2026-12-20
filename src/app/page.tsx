import RotatingWord from "@/components/RotatingWord";
import HeaderAuthButton from "@/components/HeaderAuthButton";

const TITLE = "Lernvo AI";

const FEATURES = [
  { icon: "🧠", label: "AI Tutor" },
  { icon: "⚡", label: "Smart Quizzes" },
  { icon: "📈", label: "Progress Tracking" },
  { icon: "📱", label: "Works Offline" },
];

// Fixed values (no Math.random) so server and browser render the same particles.
const PARTICLES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 1 + ((i * 7) % 3),
  duration: 12 + ((i * 13) % 14),
  delay: -((i * 29) % 20),
}));

function LogoMark() {
  return (
    <div className="fade-up relative h-20 w-20" style={{ animationDelay: "0.1s" }}>
      <div className="logo-ring absolute -inset-3 rounded-full blur-md" />
      <div className="logo-glow relative flex h-full w-full items-center justify-center rounded-[22px] bg-gradient-to-br from-violet-600 to-cyan-500">
        <span className="text-4xl font-bold text-white">L</span>
        <svg
          className="sparkle absolute right-3 top-3 h-4 w-4 text-white"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" />
        </svg>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-center overflow-hidden px-6 py-16">
      {/* Background */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
        <div className="grid-bg absolute inset-0" />
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="particle"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>

      <header className="absolute inset-x-0 top-0 z-20 flex justify-end px-5 py-4 sm:px-8">
        <HeaderAuthButton />
      </header>

      {/* Content */}
      <section className="relative z-10 flex max-w-3xl flex-col items-center text-center">
        <LogoMark />

        <div
          className="fade-up mt-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-violet-200 backdrop-blur"
          style={{ animationDelay: "0.3s" }}
        >
          <span className="relative flex h-2 w-2">
            <span className="ping absolute inline-flex h-full w-full rounded-full bg-cyan-400" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-400" />
          </span>
          Coming soon
        </div>

        <h1
          className="mt-6 text-6xl font-bold tracking-tight sm:text-8xl"
          style={{ perspective: "600px" }}
          aria-label={TITLE}
        >
          <span className="title-reveal inline-block" aria-hidden="true">
            <span className="gradient-text">{TITLE}</span>
          </span>
        </h1>

        <p
          className="fade-up mt-6 text-xl text-muted sm:text-2xl"
          style={{ animationDelay: "1.1s" }}
        >
          Learn <RotatingWord />
        </p>

        <p
          className="fade-up mt-4 max-w-xl text-base text-muted/80 sm:text-lg"
          style={{ animationDelay: "1.25s" }}
        >
          An AI learning companion that adapts to how you learn. We&apos;re putting the final
          touches on something special.
        </p>

        {/* Progress */}
        <div className="fade-up mt-10 w-full max-w-sm" style={{ animationDelay: "1.4s" }}>
          <div className="mb-2 flex justify-between text-xs uppercase tracking-widest text-muted">
            <span>Building</span>
            <span>Almost there</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
            <div className="progress-fill h-full rounded-full" />
          </div>
        </div>

        {/* Features */}
        <ul className="mt-10 flex flex-wrap justify-center gap-3">
          {FEATURES.map((f, i) => (
            <li
              key={f.label}
              className="fade-up rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-foreground/90 backdrop-blur transition hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-white/10"
              style={{ animationDelay: `${1.6 + i * 0.12}s` }}
            >
              <span className="mr-1.5" aria-hidden="true">
                {f.icon}
              </span>
              {f.label}
            </li>
          ))}
        </ul>
      </section>

      <footer
        className="fade-up absolute bottom-6 z-10 text-xs text-muted/70"
        style={{ animationDelay: "2.2s" }}
      >
        © Lernvo AI · Launching soon
      </footer>
    </main>
  );
}
