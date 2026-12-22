import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Lernvo AI – Learn AI, Machine Learning, Data Science & Python Online";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const logo = await readFile(join(process.cwd(), "public/logo.png"));
  const src = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          padding: "70px 80px",
          background: "linear-gradient(135deg, #f7faff 0%, #e3efff 55%, #c9e0ff 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ display: "flex", fontSize: 30, fontWeight: 700, color: "#1a7cf5", letterSpacing: 2 }}>LERNVO AI · lernvoai.com</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 22, fontSize: 70, fontWeight: 800, color: "#0b1437", lineHeight: 1.05 }}>
            <span>Learn. Build. Launch.</span>
            <span style={{ color: "#1a7cf5" }}>With AI.</span>
          </div>
          <div style={{ display: "flex", marginTop: 26, fontSize: 30, color: "#3a4466", maxWidth: 640, lineHeight: 1.35 }}>
            AI, Machine Learning, Data Science, Python & Full Stack courses with a personal AI tutor.
          </div>
          <div style={{ display: "flex", marginTop: 34 }}>
            <div style={{ display: "flex", background: "#1a7cf5", color: "white", fontSize: 28, fontWeight: 700, padding: "16px 34px", borderRadius: 18 }}>
              From college to corporate →
            </div>
          </div>
        </div>
        <img src={src} width={340} height={340} alt="" style={{ borderRadius: 999, boxShadow: "0 30px 60px -20px rgba(22,90,200,0.5)" }} />
      </div>
    ),
    size
  );
}
