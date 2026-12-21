// Illustrations for the home page, drawn in SVG/CSS (no stock photos).
import Image from "next/image";

export function Robot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 170" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="rb-shell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbe7fb" />
        </linearGradient>
        <linearGradient id="rb-visor" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#13234d" />
          <stop offset="1" stopColor="#060d24" />
        </linearGradient>
        <radialGradient id="rb-eye">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.35" stopColor="#7de3ff" />
          <stop offset="1" stopColor="#1673ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* antenna */}
      <line x1="80" y1="22" x2="80" y2="8" stroke="#9db4dc" strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="7" r="6" fill="#1673ff" />
      <circle cx="80" cy="7" r="10" fill="#1673ff" opacity="0.2" />
      {/* ears */}
      <rect x="10" y="48" width="18" height="38" rx="9" fill="#1673ff" />
      <rect x="132" y="48" width="18" height="38" rx="9" fill="#1673ff" />
      {/* head */}
      <rect x="22" y="20" width="116" height="92" rx="38" fill="url(#rb-shell)" stroke="#c9d8f2" strokeWidth="2" />
      <rect x="34" y="36" width="92" height="58" rx="26" fill="url(#rb-visor)" />
      <circle cx="62" cy="65" r="15" fill="url(#rb-eye)" />
      <circle cx="98" cy="65" r="15" fill="url(#rb-eye)" />
      <rect x="54" y="57" width="16" height="16" rx="8" fill="#66d9ff" />
      <rect x="90" y="57" width="16" height="16" rx="8" fill="#66d9ff" />
      <path d="M70 82q10 7 20 0" stroke="#66d9ff" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M44 44q14-8 30-6" stroke="#ffffff" strokeOpacity="0.25" strokeWidth="4" fill="none" strokeLinecap="round" />
      {/* body */}
      <path d="M44 118h72q12 0 14 12l6 34H24l6-34q2-12 14-12z" fill="url(#rb-shell)" stroke="#c9d8f2" strokeWidth="2" />
      <rect x="64" y="128" width="32" height="20" rx="8" fill="#e8f0ff" stroke="#c9d8f2" />
      <circle cx="80" cy="138" r="5" fill="#1673ff" />
      <rect x="70" y="108" width="20" height="12" rx="4" fill="#c9d8f2" />
    </svg>
  );
}

function Chip({ icon, title, sub, className }: { icon: React.ReactNode; title: string; sub: string; className: string }) {
  return (
    <div className={`hp-float absolute flex origin-top-left scale-[0.78] items-center gap-2.5 rounded-2xl border border-white bg-white/95 px-3.5 py-2.5 sm:scale-100 shadow-[0_12px_30px_-10px_rgba(22,115,255,0.35)] ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-lg">{icon}</span>
      <span className="leading-tight">
        <span className="block text-sm font-bold text-[#0b1b3f]">{title}</span>
        <span className="block text-xs text-slate-500">{sub}</span>
      </span>
    </div>
  );
}

const CODE: { t: string; c: string }[][] = [
  [{ t: "from", c: "#c792ea" }, { t: " lernvo ", c: "#e6edf7" }, { t: "import", c: "#c792ea" }, { t: " Tutor", c: "#82aaff" }],
  [],
  [{ t: "def", c: "#c792ea" }, { t: " build_app", c: "#82aaff" }, { t: "(idea):", c: "#e6edf7" }],
  [{ t: "    plan = Tutor.", c: "#e6edf7" }, { t: "plan", c: "#82aaff" }, { t: "(idea)", c: "#e6edf7" }],
  [{ t: "    code = ", c: "#e6edf7" }, { t: "write", c: "#82aaff" }, { t: "(plan)", c: "#e6edf7" }],
  [{ t: "    ", c: "" }, { t: "return", c: "#c792ea" }, { t: " launch(code)", c: "#e6edf7" }],
  [],
  [{ t: "# 🚀 Live in minutes", c: "#5c7099" }],
];

export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[1.25] w-full max-w-[640px]">
      {/* soft blue backdrop */}
      <svg viewBox="0 0 640 512" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <linearGradient id="hv-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#dbeaff" />
            <stop offset="1" stopColor="#b9d6ff" />
          </linearGradient>
        </defs>
        <path d="M70 250C60 130 170 60 300 70s290 40 300 170-80 230-250 240S80 370 70 250z" fill="url(#hv-bg)" opacity="0.75" />
        <path d="M120 420c120 40 300 40 440-30" stroke="#1673ff" strokeOpacity="0.25" strokeWidth="3" fill="none" />
      </svg>

      {/* laptop */}
      <div className="absolute left-[14%] right-[8%] top-[20%]">
        <div className="rounded-t-2xl border-[7px] border-b-0 border-[#1d2433] bg-[#0b1324] shadow-2xl shadow-blue-900/30">
          <div className="flex items-center gap-1.5 border-b border-white/5 px-3 py-2">
            <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
            <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
            <span className="h-2 w-2 rounded-full bg-[#28c840]" />
            <span className="ml-3 rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400">app.py</span>
            <span className="ml-auto rounded-md bg-[#1673ff]/20 px-2 py-0.5 text-[10px] font-semibold text-[#7cb5ff]">AI Tutor ●</span>
          </div>
          <div className="grid grid-cols-[1fr_38%] gap-0">
            <pre className="overflow-hidden px-3 py-3 font-mono text-[9px] leading-[1.7] sm:text-[11px]">
              {CODE.map((line, i) => (
                <div key={i} className="flex">
                  <span className="mr-3 w-3 select-none text-right text-slate-600">{i + 1}</span>
                  <span>
                    {line.map((tok, j) => (
                      <span key={j} style={{ color: tok.c }}>
                        {tok.t}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
              <span className="hp-caret ml-6 inline-block h-3 w-1.5 bg-[#7cb5ff]" />
            </pre>
            <div className="space-y-2 border-l border-white/5 p-2.5">
              <div className="rounded-lg rounded-tl-sm bg-[#1673ff] px-2 py-1.5 text-[9px] leading-snug text-white sm:text-[10px]">
                How do I deploy this app?
              </div>
              <div className="rounded-lg rounded-tr-sm bg-white/10 px-2 py-1.5 text-[9px] leading-snug text-slate-200 sm:text-[10px]">
                Push to GitHub and connect Vercel. I&apos;ll walk you through it ✨
              </div>
              <div className="flex items-center justify-center pt-1">
                <Image src="/logo-mark.png" alt="" width={64} height={40} className="h-7 w-auto opacity-90 sm:h-9" />
              </div>
            </div>
          </div>
        </div>
        <div className="relative h-3 rounded-b-xl bg-gradient-to-b from-[#c9d3e3] to-[#9aa8bf] shadow-lg">
          <div className="absolute left-1/2 top-0 h-1.5 w-16 -translate-x-1/2 rounded-b-md bg-[#8593ab]" />
        </div>
      </div>

      {/* audience chips */}
      <Chip icon="🎓" title="Student" sub="Build Skills" className="left-[6%] top-[3%]" />
      <Chip icon="💼" title="Professional" sub="Upskill & Grow" className="left-[39%] top-[0%] hidden [animation-delay:-2s] sm:flex" />
      <Chip icon="🌱" title="Beginner" sub="Learn with Ease" className="right-[2%] top-[4%] origin-top-right [animation-delay:-4s]" />

      {/* robot */}
      <Robot className="hp-float absolute bottom-[2%] left-[0%] w-[24%] drop-shadow-[0_16px_24px_rgba(22,115,255,0.3)] [animation-delay:-1s]" />

      {/* progress card */}
      <div className="hp-float absolute bottom-[4%] right-[2%] flex items-center gap-3 rounded-2xl border border-white bg-white/95 p-3 shadow-[0_16px_34px_-12px_rgba(22,115,255,0.4)] [animation-delay:-3s]">
        <Ring value={72} size={52} />
        <div className="leading-tight">
          <div className="text-xs text-slate-500">AI Product Builder</div>
          <div className="text-sm font-bold text-[#0b1b3f]">Module 8 of 11</div>
        </div>
      </div>

      {/* sparkles */}
      <span className="absolute left-[30%] top-[16%] text-xl text-[#1673ff]">✦</span>
      <span className="absolute right-[10%] top-[30%] text-sm text-[#1673ff]/70">✦</span>
    </div>
  );
}

export function Ring({ value, size = 96, stroke = 8, label = true }: { value: number; size?: number; stroke?: number; label?: boolean }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e3edff" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ring-grad)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
        />
        <defs>
          <linearGradient id="ring-grad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22b8ff" />
            <stop offset="1" stopColor="#1673ff" />
          </linearGradient>
        </defs>
      </svg>
      {label && (
        <span className="absolute inset-0 flex items-center justify-center font-bold text-[#0b1b3f]" style={{ fontSize: size * 0.24 }}>
          {value}%
        </span>
      )}
    </div>
  );
}
