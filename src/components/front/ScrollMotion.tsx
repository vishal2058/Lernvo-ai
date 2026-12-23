"use client";

import { useEffect, useRef } from "react";

const PARTS =
  ".wk-strip li, .wk-h2, .wk-skills li, .wk-first, .wk-three article, .wk-proof > div, .wk-proof li, .wk-see, .wk-say > p, .wk-mail, .wk-form, .wk-faq details, .wk-hall, .wk-jump a, .wk-shot, .wk-text, .wk-photos li, .wk-says figure, .wk-college, .wk-firms li, .wk-team li, .wk-post";
const EASE = "cubic-bezier(0.2, 0.75, 0.25, 1)";

/**
 * Scroll effects for the front pages: each part glides in from the side the reader is moving to,
 * both down and up, the big picture moves a little slower than the page, and a thin line shows how far they are.
 * Nothing is hidden before this runs, so the page also reads fine without JavaScript.
 */
export default function ScrollMotion() {
  const line = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page = line.current?.closest<HTMLElement>(".wk");
    if (!page) return;
    const parts = [...page.querySelectorAll<HTMLElement>(PARTS)];
    const picture = page.querySelector<HTMLElement>(".wk-pic");
    const big = page.querySelector<HTMLElement>(".wk-big");
    let last = scrollY;
    let up = false;
    let frame = 0;
    let first = true;

    const seen = new IntersectionObserver((entries) => {
      const coming = entries.filter((e) => e.isIntersecting);
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) {
          el.style.opacity = "0";
          continue;
        }
        el.style.opacity = "";
        if (first) continue; // already on the screen when the page opened
        const order = Math.min(coming.indexOf(e), 6);
        const image = el.matches(".wk-shot, .wk-hall");
        el.animate(
          [
            { opacity: 0, transform: `translateY(${up ? -34 : 44}px) scale(${image ? 0.93 : 0.98})` },
            { opacity: 1, transform: "none" },
          ],
          { duration: image ? 850 : 650, delay: order * 70, easing: EASE, fill: "backwards" }
        );
      }
      first = false;
    });
    parts.forEach((el) => seen.observe(el));

    // The number of colleges counts up each time it comes on the screen.
    const total = parseInt(big?.textContent ?? "", 10);
    let counting = 0;
    const count = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(counting);
      if (!big || !total) return;
      big.textContent = `${total}+`;
      if (!e.isIntersecting) return;
      const from = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - from) / 1100);
        big.textContent = `${Math.max(1, Math.round(total * (1 - (1 - t) ** 3)))}${t < 1 ? "" : "+"}`;
        if (t < 1) counting = requestAnimationFrame(step);
      };
      counting = requestAnimationFrame(step);
    });
    if (big && total) count.observe(big);

    const draw = () => {
      frame = 0;
      const y = scrollY;
      if (Math.abs(y - last) > 1) up = y < last;
      last = y;
      const room = document.documentElement.scrollHeight - innerHeight;
      if (line.current) line.current.style.transform = `scaleX(${room > 0 ? Math.min(1, y / room) : 0})`;
      if (picture && y < 1200) picture.style.translate = `0 ${Math.round(y * (innerWidth > 1060 ? 0.16 : 0.05))}px`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    addEventListener("scroll", onScroll, { passive: true });
    draw();

    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      cancelAnimationFrame(counting);
      seen.disconnect();
      count.disconnect();
      parts.forEach((el) => (el.style.opacity = ""));
      if (picture) picture.style.translate = "";
      if (big && total) big.textContent = `${total}+`;
    };
  }, []);

  return <div ref={line} className="wk-line" aria-hidden="true" />;
}
