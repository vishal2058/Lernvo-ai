import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Lernvo AI: AI workshops for colleges in Pune";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const desk = await readFile(join(process.cwd(), "public/front/desk-share.jpg"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0c1523", fontFamily: "sans-serif" }}>
        <img src={`data:image/jpeg;base64,${desk.toString("base64")}`} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: 590, paddingLeft: 64 }}>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, color: "#fbf4e9" }}>Lernvo AI</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontSize: 70, fontWeight: 700, color: "#fbf4e9", lineHeight: 1.05, letterSpacing: -2 }}>
            <span>AI workshops</span>
            <span style={{ color: "#f7a14a" }}>for colleges</span>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 29, color: "#d5dae3", lineHeight: 1.35 }}>Agentic AI, generative AI, neural networks and machine learning</div>
        </div>
      </div>
    ),
    size
  );
}
