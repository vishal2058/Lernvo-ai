// Line icons for the student dashboard (24px grid, inherit colour from text).
import type { ReactNode } from "react";

const PATHS = {
  home: <path d="m3 11 9-8 9 8M5.5 9.5V20h4.7v-5.5h3.6V20h4.7V9.5" />,
  cap: <path d="M12 4.5 2.5 9 12 13.5 21.5 9 12 4.5zM6.5 11.2v5c3 2.8 8 2.8 11 0v-5M21.5 9v6" />,
  path: (
    <>
      <circle cx="6" cy="6" r="2.4" />
      <circle cx="17.5" cy="5.5" r="2" />
      <circle cx="6" cy="18" r="2.4" />
      <circle cx="18" cy="17.5" r="2.8" />
      <path d="M8.4 6h7M12 6v5.5H6v4M12 11.5h6v3.2" />
    </>
  ),
  briefcase: <path d="M3 8.5h18V19a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19V8.5zM8.5 8.5V5.5a1.5 1.5 0 0 1 1.5-1.5h4a1.5 1.5 0 0 1 1.5 1.5v3M3 13.5h6.5m5 0H21M9.5 12h5v3.5h-5z" />,
  clipcheck: <path d="M8 4.5H5.5A1.5 1.5 0 0 0 4 6v13.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H16M8 3h8v3.5H8zM8.5 13.5l2.5 2.5 4.5-5" />,
  shield: <path d="M8.5 4 12 2.5 15.5 4H19a1 1 0 0 1 1 1v9.5c0 2-1 3-2.5 4L12 21.5l-5.5-3c-1.5-1-2.5-2-2.5-4V5a1 1 0 0 1 1-1h3.5zM8.5 11.5l2.5 2.5 4.5-5" />,
  book: <path d="M3 4.5h18V18H14l-2 2-2-2H3V4.5zM12 4.5V17M6 8.5h3M6 12h3M15 8.5h3M15 12h3" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20v-1.5a5 5 0 0 1 5-4.5h3a5 5 0 0 1 5 4.5V20h-13zM15.5 4.7a3.5 3.5 0 0 1 0 6.6M18 14.3a5 5 0 0 1 3.5 4.2V20h-2.5" />
    </>
  ),
  badge: (
    <>
      <path d="M4 4.5h5V3h6v1.5h5V21H4V4.5zM12 15v2.5" />
      <circle cx="12" cy="11.5" r="3" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M12 2.5 14.3 5l3.4-.4.4 3.4L21 10l-1.7 3L20 16.3l-3.3.9L15 20.2l-3-1.2-3 1.2-1.7-3L4 16.3l.7-3.3L3 10l2.9-2 .4-3.4 3.4.4L12 2.5z" />
    </>
  ),
  play: <path d="M6.5 4.2v15.6L19 12 6.5 4.2z" />,
  code: <path d="m7 7.5-5 4.5 5 4.5M17 7.5l5 4.5-5 4.5M14 5l-4 14" />,
  award: (
    <>
      <path d="m12 2 2.2 1.5 2.7.1.9 2.5 2.1 1.7-.8 2.6.8 2.5-2.1 1.7-.9 2.5-2.7.1L12 18.7l-2.2-1.5-2.7-.1-.9-2.5-2.1-1.7.8-2.5-.8-2.6 2.1-1.7.9-2.5 2.7-.1L12 2z" />
      <circle cx="12" cy="10.3" r="3" />
      <path d="M8.5 17v5l3.5-1.8 3.5 1.8v-5" />
    </>
  ),
  bars: <path d="M3.5 21v-5h2.5v5zM8.8 21v-9h2.5v9zM14 21V8h2.5v13zM19 21V3.5h2.5V21z" />,
  brain: <path d="M12 5a3 3 0 0 0-5.6-1A3.2 3.2 0 0 0 4 8.6 3.5 3.5 0 0 0 4 15a3.5 3.5 0 0 0 3.8 4.7A2.6 2.6 0 0 0 12 19V5zm0 0a3 3 0 0 1 5.6-1A3.2 3.2 0 0 1 20 8.6a3.5 3.5 0 0 1 0 6.4 3.5 3.5 0 0 1-3.8 4.7A2.6 2.6 0 0 1 12 19M8.8 8.5 7 10.5M8.8 15.5l-2-2M15.2 8.5l1.8 2M15.2 15.5l2-2" />,
  neural: (
    <>
      <path d="M12 3.5 19.5 8v8L12 20.5 4.5 16V8L12 3.5zM12 3.5V9M19.5 8l-5 2.7M19.5 16l-5-2.7M12 20.5V15M4.5 16l5-2.7M4.5 8l5 2.7" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  cloud: <path d="M7 19a4.7 4.7 0 0 1-.8-9.3A6.2 6.2 0 0 1 18 9.6 4.7 4.7 0 0 1 17.5 19H7z" />,
  clipboard: <path d="M8 4.5H5.5A1.5 1.5 0 0 0 4 6v13.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H16M8 3h8v3.5H8zM8 11h8M8 14h8M8 17h5" />,
  quiz: (
    <>
      <rect x="3" y="4" width="18" height="16.5" rx="2" />
      <path d="M9.8 10a2.3 2.3 0 1 1 3.2 2.1c-.7.3-1 .8-1 1.6M12 16.6v.1" />
    </>
  ),
  video: <path d="M2.5 6.5h13v11.5h-13zM15.5 10.5l6-3.5v10.5l-6-3.5" />,
  search: (
    <>
      <circle cx="11" cy="11" r="7.5" />
      <path d="m16.5 16.5 5 5" />
    </>
  ),
  bell: <path d="M12 3a6 6 0 0 0-6 6c0 5-2 6.5-2 8h16c0-1.5-2-3-2-8a6 6 0 0 0-6-6zM9.8 20a2.4 2.4 0 0 0 4.4 0" />,
  down: <path d="m6 9 6 6 6-6" />,
  right: <path d="m9 5 7 7-7 7" />,
  arrow: <path d="M4 12h16M14 6l6 6-6 6" />,
  dots: <path d="M12 5v.01M12 12v.01M12 19v.01" strokeWidth="3.2" />,
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 5-5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 22s7.5-7 7.5-12.5a7.5 7.5 0 0 0-15 0C4.5 15 12 22 12 22z" />
      <circle cx="12" cy="9.5" r="2.7" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4.5" />
      <path d="M4 21v-1.5a5 5 0 0 1 5-4.5h6a5 5 0 0 1 5 4.5V21H4z" />
    </>
  ),
  grid: <path d="M3.5 3.5h6.5V10H3.5zM14 3.5h6.5V10H14zM3.5 14h6.5v6.5H3.5zM14 14h6.5v6.5H14z" />,
  check: <path d="m5 12.5 4.7 4.7L19.5 7" />,
  plus: <path d="M12 5v14M5 12h14" />,
  download: <path d="M12 3v12M7 10.5l5 5 5-5M3.5 16v4.5h17V16" />,
  menu: <path d="M4 6.5h16M4 12h16M4 17.5h16" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  clock: (
    <>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 8.5V13l3 2M9.5 2.5h5" />
    </>
  ),
  trash: <path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5 7.5 20.5h9l1-14M10 10.5v6M14 10.5v6" />,
  terminal: <path d="M3 4.5h18v15H3zM7 9l3 3-3 3M12.5 15H17" />,
  sun: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" />,
  moon: <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />,
  gamepad: <path d="M7 7.5h10a5 5 0 0 1 5 5V15a3.5 3.5 0 0 1-6.3 2L14.5 15.5h-5L8.3 17A3.5 3.5 0 0 1 2 15v-2.5a5 5 0 0 1 5-5zM7.5 10v3.5M5.8 11.7h3.5M15.5 11.5h.01M18 13h.01" />,
  logout: <path d="M9.5 3.5h-5v17h5M15 7.5l4.5 4.5-4.5 4.5M9.5 12h10" />,
} satisfies Record<string, ReactNode>;

const SOLID = {
  bolt: <path d="M14 2 5 13.5h6L9.5 22 19 10h-6l1-8z" />,
  star: <path d="m12 2.5 2.9 6.1 6.6.9-4.8 4.7 1.2 6.7L12 17.7l-5.9 3.2 1.2-6.7L2.5 9.5l6.6-.9L12 2.5z" />,
  sparkle: <path d="M11 4c.8 5 2.5 6.7 7.5 7.5-5 .8-6.7 2.5-7.5 7.5-.8-5-2.5-6.7-7.5-7.5C8.5 10.7 10.2 9 11 4zM19 2c.3 1.8 1 2.5 2.7 2.8C20 5.1 19.3 5.8 19 7.5c-.3-1.7-1-2.4-2.7-2.7C18 4.5 18.7 3.8 19 2zM19 16c.3 1.7 1 2.4 2.6 2.7-1.6.3-2.3 1-2.6 2.6-.3-1.6-1-2.3-2.6-2.6 1.6-.3 2.3-1 2.6-2.7z" />,
  flame: (
    <>
      <path fill="#f4511e" d="M12.5 1.5c.5 4 5.2 5.8 6.2 10.5C19.8 17.5 16.5 22 12 22s-7.8-3.5-7.5-8.2C4.7 10.8 6.5 9 7 6.5c1.5.8 2.3 2 2.5 3.5 1.8-2 3-5 3-8.5z" />
      <path fill="#ffb300" d="M12.3 10.5c.3 2.5 3.2 3.5 3.2 6.7 0 2.7-1.6 4.3-3.6 4.3s-3.6-1.5-3.6-4c0-1.7.9-2.5 1.2-3.8.8.3 1.2.9 1.3 1.6.9-1.2 1.5-2.9 1.5-4.8z" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS | keyof typeof SOLID;

export function Icon({ name, className = "" }: { name: IconName; className?: string }) {
  const solid = name in SOLID;
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`sd-i ${className}`}
      {...(solid
        ? { fill: "currentColor" }
        : { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round" as const, strokeLinejoin: "round" as const })}
    >
      {solid ? SOLID[name as keyof typeof SOLID] : PATHS[name as keyof typeof PATHS]}
    </svg>
  );
}
