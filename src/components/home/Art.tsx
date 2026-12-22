export function Ring({ value, size = 96, stroke = 9, id = "ring-grad" }: { value: number; size?: number; stroke?: number; id?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#22c3ff" />
            <stop offset="1" stopColor="#1673ff" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e6eefc" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={`url(#${id})`}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          className="hp-ring"
          style={{ "--c": c } as React.CSSProperties}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-bold text-[#0b1437]" style={{ fontSize: size * 0.25 }}>
        {value}%
      </span>
    </div>
  );
}
