import { ImageResponse } from "next/og";

export const alt = "Omi Health, a website and mobile design study by Sergio Piñeros";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f8f5ed", color: "#332c24", padding: 70, flexDirection: "column", justifyContent: "space-between" }}>
      <span style={{ fontSize: 36, color: "#1274ce" }}>Omi Health</span>
      <div style={{ display: "flex", fontSize: 102, lineHeight: 1, letterSpacing: "-0.065em" }}>For all their tomorrows.</div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 25 }}><span>Website · iOS · Android</span><span>Sergio Piñeros</span></div>
    </div>, size
  );
}
