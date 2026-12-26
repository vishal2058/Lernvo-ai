import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "./icons";

type P = [x: number, y: number];
const LAYERS: P[][] = [
  [[42, 44], [42, 97], [42, 150]],
  [[120, 24], [120, 73], [120, 121], [120, 170]],
  [[200, 44], [200, 97], [200, 150]],
  [[278, 70], [278, 124]],
];
const WIRES = LAYERS.slice(1).flatMap((to, l) => LAYERS[l].flatMap((a, i) => to.map((b, j) => ({ a, b, k: l * 16 + i * 4 + j }))));
const DOTS: P[] = [[58, 142], [84, 118], [104, 131], [128, 104], [150, 112], [170, 82], [194, 90], [216, 62], [242, 66], [262, 40]];
const delay = (s: number) => ({ animationDelay: `${s}s` }) as CSSProperties;

/** The computer. Its screen shows a neural network, then machine learning, then an AI chip, again and again. */
function Computer() {
  return (
    <div className="sd-pc" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/dashboard/laptop.webp" alt="" width={560} height={461} draggable={false} />
      <svg viewBox="0 0 320 194">
        <defs>
          <linearGradient id="pc-bg" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#0b1a6e" /><stop offset="1" stopColor="#050a2e" /></linearGradient>
          {[["b", "#d7f0ff", "#28a6ff", "#0a3fe0"], ["v", "#f1e2ff", "#a45bff", "#5a12d6"], ["o", "#fff3d0", "#ffb020", "#e86a00"], ["g", "#e0ffee", "#2df0a0", "#00985c"]].map(([id, x, y, z]) => (
            <radialGradient key={id} id={`pc-${id}`} cx=".35" cy=".28" r=".8"><stop stopColor={x} /><stop offset=".42" stopColor={y} /><stop offset="1" stopColor={z} /></radialGradient>
          ))}
        </defs>
        <rect width="320" height="194" rx="5" fill="url(#pc-bg)" />
        <g className="pc-scene">
          {WIRES.map(({ a, b, k }) => <path key={`w${k}`} d={`M${a}L${b}`} stroke="#4d7dff" strokeOpacity=".5" strokeWidth="1.8" />)}
          {WIRES.filter((w) => w.k % 5 < 2).map(({ a, b, k }) => <path key={`p${k}`} className="pc-pulse" pathLength={100} d={`M${a}L${b}`} style={delay(-(k % 7) * 0.31)} />)}
          {LAYERS.flatMap((layer, l) => layer.map(([x, y], i) => <circle key={`${l}-${i}`} className="pc-node" cx={x} cy={y} r={l === 3 ? 19 : 16} fill={`url(#pc-${"bvbo"[l]})`} style={delay(l * 0.4 + i * 0.12)} />))}
        </g>
        <g className="pc-scene">
          <path d="M34 20V164H292" stroke="#5f86ff" strokeWidth="4" fill="none" strokeLinecap="round" />
          {DOTS.map(([x, y], i) => <circle key={x} className="pc-node" cx={x} cy={y} r="9.500" fill={`url(#pc-${i % 2 ? "v" : "b"})`} style={delay(i * 0.13)} />)}
          <path className="pc-line" pathLength={100} d="M46 150 276 34" />
        </g>
        <g className="pc-scene">
          {[[160, 52, 160, 8, 232, 8], [160, 142, 160, 184, 88, 184], [205, 80, 262, 80, 262, 40], [205, 114, 288, 114, 288, 160], [115, 80, 58, 80, 58, 40], [115, 114, 32, 114, 32, 160]].map((p, i) => (
            <g key={i}>
              <path d={`M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}`} stroke="#4d7dff" strokeOpacity=".6" strokeWidth="4" fill="none" strokeLinejoin="round" />
              <path className="pc-pulse is-thick" pathLength={100} d={`M${p[0]} ${p[1]}L${p[2]} ${p[3]}L${p[4]} ${p[5]}`} style={delay(-i * 0.35)} />
              <circle cx={p[4]} cy={p[5]} r="9" fill={`url(#pc-${"ogvbvo"[i]})`} />
            </g>
          ))}
          <rect className="pc-chip" x="112" y="49" width="96" height="96" rx="20" fill="url(#pc-b)" />
          <rect x="125" y="62" width="70" height="70" rx="12" fill="#07104a" />
          <text x="160" y="111" textAnchor="middle" fontSize="40" fontWeight="800" fill="#fff">AI</text>
        </g>
      </svg>
    </div>
  );
}

/** The banner with the student's name. Its arrow opens the next chapter. */
export default function Hero({ name, href, button }: { name: string; href: string; button: string }) {
  return (
    <section className="sd-hero" aria-labelledby="hero-title">
      <div>
        <p>Learn · Practice · Build</p>
        <h2 id="hero-title">Together we grow, <b style={name.length > 8 ? { fontSize: `${Math.max(0.5, 8.5 / name.length)}em`, zoom: 1.9 } : undefined}>{name}!</b></h2>
        <Link href={href}><span><Icon name="arrow" /></span>{button}</Link>
      </div>
      <Computer />
    </section>
  );
}
