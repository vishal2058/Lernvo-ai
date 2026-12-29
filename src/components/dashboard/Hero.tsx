"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import type { NextStep } from "./nextStep";
import { CODE_LENGTH, EPOCHS, HH, Screen, Trainer, W } from "./training";

/** The picture, and where the corners of the display are in it. Both come from scripts/dashboard/laptop.py. */
const PIC = { w: 2100, h: 700 };
const CORNERS = [[0.65485, 0.07459], [0.94151, 0.08471], [0.92522, 0.67389], [0.63469, 0.60363]].map(([x, y]) => [x * PIC.w, y * PIC.h]);

/** The CSS transform that lays a flat W by HH screen exactly on the display in the picture. */
function onDisplay() {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = CORNERS;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2;
  const sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det;
  const m = [(x1 - x0 + g * x1) / W, (y1 - y0 + g * y1) / W, 0, g / W, (x3 - x0 + h * x3) / HH, (y3 - y0 + h * y3) / HH, 0, h / HH, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((v) => +v.toFixed(9)).join(",")})`;
}
const PLACE: CSSProperties = { width: W, height: HH, transform: onDisplay() };

/** A photo-real laptop. On its screen a real neural network learns, one data set after the other. */
function Laptop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("calm");
    let raf = 0, last = 0, seen = true, wait = 0, typed = 0, run = 0, frame = 0, width = 0;
    let net = new Trainer(run);
    let screen: Screen | null = null;
    const paint = () => screen?.draw(net, typed, Math.floor(performance.now() / 500) % 2 === 1);
    const fit = () => {
      const shown = canvas.getBoundingClientRect().width;
      if (!shown || Math.abs(shown - width) < 2) return;
      width = shown;
      screen = new Screen(canvas, shown < 260, Math.min(1.4, Math.max(0.3, (shown / W) * Math.min(Math.max(devicePixelRatio, 1.3), 2.5) * 1.15)));
      paint();
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (now - last < 32 || document.hidden || !seen) return;
      last = now;
      frame++;
      if (typed < CODE_LENGTH) typed += 6;
      else if (net.epoch < EPOCHS) {
        net.step();
        if (frame % 2 || net.epoch === EPOCHS) net.look();
      } else if (++wait > 130) {
        wait = 0;
        typed = Math.round(CODE_LENGTH * 0.62);
        net = new Trainer(++run);
      } else if (wait % 15) return;
      paint();
    };
    const start = () => {
      if (calm) {
        typed = CODE_LENGTH;
        while (net.epoch < EPOCHS) net.step();
        net.look();
      } else raf = requestAnimationFrame(tick);
      fit();
      canvas.classList.add("is-on");
    };
    const size = new ResizeObserver(() => screen && fit());
    size.observe(canvas.closest(".sd-hero")!);
    const view = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
    view.observe(canvas.closest(".sd-hero")!);
    // the first drawing needs the page's own font
    let gone = false;
    void document.fonts.ready.then(() => !gone && start());
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      view.disconnect();
    };
  }, []);
  return (
    <div className="sd-studio" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/dashboard/studio.webp" alt="" width={PIC.w} height={PIC.h} draggable={false} fetchPriority="high" />
      <canvas ref={ref} width={W} height={HH} style={PLACE} />
    </div>
  );
}

/** The banner: where the student is, and one button to go on. */
export default function Hero({ name, course, next }: { name: string; course: string; next: NextStep }) {
  return (
    <section className="sd-hero" aria-labelledby="hero-title">
      <Laptop />
      <div className="sd-hero-text">
        <p className="sd-hero-at">{course}{next.steps.length > 0 && <span>{next.kicker}</span>}</p>
        <h2 id="hero-title">Build real AI, <span>{name}.</span></h2>
        <p className="sd-hero-next">Next: {next.title}</p>
        <Link href={next.href}>{next.button}<Icon name="arrow" /></Link>
        {next.percent > 0 && <div className="sd-hero-bar" role="img" aria-label={`${next.percent}% of the ${course} course done`}><i><b style={{ width: `${next.percent}%` }} /></i>{next.percent}% done</div>}
      </div>
      <p className="sd-hero-live"><i />On the screen: a real neural network, learning live in your browser</p>
    </section>
  );
}
