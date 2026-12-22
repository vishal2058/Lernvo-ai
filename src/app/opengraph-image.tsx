import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Lernvo AI – Learn AI, Machine Learning, Data Science & Python Online";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const icon = await readFile(join(process.cwd(), "public/icon-512.png"));
  const bold = await readFile(join(process.cwd(), "src/app/og-bold.ttf"));
  const src = `data:image/png;base64,${icon.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 76px", background: "#1244f0", color: "white", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 46, fontWeight: 700 }}>
          <img src={src} width={92} height={92} alt="" style={{ borderRadius: 22, border: "3px solid rgba(255,255,255,0.6)" }} />
          Lernvo AI
        </div>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 104, fontWeight: 800, lineHeight: 1, letterSpacing: -4 }}>
          <span>Learn AI by building</span>
          <span>real things.</span>
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", background: "#ffc629", color: "#07153d", fontSize: 34, fontWeight: 700, padding: "18px 34px", borderRadius: 18 }}>
          Python opens first
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Geist", data: bold, weight: 700, style: "normal" }] }
  );
}
