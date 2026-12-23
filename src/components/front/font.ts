import localFont from "next/font/local";

/** The heading typeface of the front pages (Source Serif 4, only the letters we use). */
export const serif = localFont({
  src: [
    { path: "../../fonts/source-serif-normal.woff2", weight: "600", style: "normal" },
    { path: "../../fonts/source-serif-italic.woff2", weight: "600", style: "italic" },
  ],
  variable: "--wk-serif",
  display: "swap",
});
