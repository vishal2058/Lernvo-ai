// Line icons used on the home page.
type P = { className?: string };
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
  brain: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 1 5 3 3 0 0 0 4 3V3z" />
      <path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-1 5 3 3 0 0 1-4 3V3z" />
      <path d="M9 8h-2M9 13H6.5M15 8h2M15 13h2.5" />
    </svg>
  ),
  code: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
    </svg>
  ),
  layers: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="m12 3 9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />
    </svg>
  ),
  cloud: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M7 18a5 5 0 1 1 1.2-9.86A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18H7z" />
    </svg>
  ),
  shield: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3z" />
      <path d="M12 9v4M12 16h.01" />
    </svg>
  ),
  rocket: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M14 4c3-1 6-1 6-1s0 3-1 6l-6 6-4-4 5-7z" />
      <path d="M9 11 5 11l-2 3 5 1M13 15v4l-3 2-1-5" />
      <circle cx="15.5" cy="8.5" r="1.3" />
    </svg>
  ),
  chart: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M4 20V10M10 20V4M16 20v-7M21 20H3" />
    </svg>
  ),
  phone: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="6" y="2.5" width="12" height="19" rx="3" />
      <path d="M11 18.5h2" />
    </svg>
  ),
  bolt: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8z" />
    </svg>
  ),
  arrow: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  ),
  play: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M8 5v14l11-7z" />
    </svg>
  ),
  globe: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" />
    </svg>
  ),
  check: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.4}>
      <path d="m5 12 4 4 10-10" />
    </svg>
  ),
  home: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 3 3 10.5V21h6.5v-6h5v6H21V10.5L12 3z" />
    </svg>
  ),
  book: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v14.5" />
    </svg>
  ),
  user: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4.5-6 8-6s7 2 8 6" />
    </svg>
  ),
};
