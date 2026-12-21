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
  cap: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="m2 9 10-5 10 5-10 5L2 9z" />
      <path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6" />
    </svg>
  ),
  briefcase: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18M10 12v2h4v-2" />
    </svg>
  ),
  sprout: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M11 21v-7C11 9 7 6 2.5 6.5 2 11 5 14 11 14zM13 21v-9c0-4 3.5-7.5 8.5-7-.3 5-3.5 8-8.5 8z" />
    </svg>
  ),
  bell: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15L6 16zM10 21h4" />
    </svg>
  ),
  menu: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2}>
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  ),
  chevron: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}>
      <path d="m9 5 7 7-7 7" />
    </svg>
  ),
  search: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  ),
  sparkle: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M9 2c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7zM18 13c.4 2.4 1.6 3.6 4 4-2.4.4-3.6 1.6-4 4-.4-2.4-1.6-3.6-4-4 2.4-.4 3.6-1.6 4-4z" />
    </svg>
  ),
  bars: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <rect x="3" y="12" width="4" height="9" rx="1" />
      <rect x="10" y="7" width="4" height="14" rx="1" />
      <rect x="17" y="3" width="4" height="18" rx="1" />
    </svg>
  ),
  video: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="2.5" y="5" width="14" height="14" rx="3" />
      <path d="m16.5 10 5-3v10l-5-3" />
    </svg>
  ),
  terminal: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="2.5" y="4" width="19" height="16" rx="3" />
      <path d="m7 9 3 3-3 3M12.5 15H17" />
    </svg>
  ),
  award: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="12" cy="9" r="6" />
      <path d="m8.5 14-1.5 7 5-3 5 3-1.5-7" />
    </svg>
  ),
  users: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20c.7-3.5 3.3-5.5 6.5-5.5s5.8 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .6 3.2 2.5 3.5 5.5" />
    </svg>
  ),
  target: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </svg>
  ),
  chat: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M4 5h16v11H9l-5 4V5z" />
      <path d="M8 10h8M8 13h5" />
    </svg>
  ),
  building: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M4 21V5l8-2v18M12 8h8v13M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2" />
    </svg>
  ),
  clipboard: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" />
    </svg>
  ),
  database: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <ellipse cx="12" cy="5.5" rx="8" ry="3" />
      <path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
    </svg>
  ),
  wifiOff: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0" />
      <circle cx="12" cy="19" r="1" fill="currentColor" />
    </svg>
  ),
  gamepad: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M6 8h12a4 4 0 0 1 4 4v1a4 4 0 0 1-7 2.6L14 15h-4l-1 .6A4 4 0 0 1 2 13v-1a4 4 0 0 1 4-4z" />
      <path d="M7 11v3M5.5 12.5h3M16 12h.01M18 13.5h.01" />
    </svg>
  ),
  x: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.4}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  ),
  plus: ({ className }: P) => (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={2.2}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  ),
};
