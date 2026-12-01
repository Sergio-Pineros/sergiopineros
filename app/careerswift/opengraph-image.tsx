import { ImageResponse } from "next/og";

export const alt = "Role Fit, a Careerswift concept by Sergio Piñeros";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#fdfbf7",
          padding: "64px 72px",
          color: "#111111",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#6b675e" }}>
          <span>Sergio Piñeros</span>
          <span>Independent concept</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              width: 92,
              height: 92,
              borderRadius: 999,
              border: "10px solid #d4e5fc",
              boxShadow: "inset 0 0 0 18px #fdfbf7, inset 0 0 0 28px #1570ef",
            }}
          />
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: "-0.06em", lineHeight: 0.95 }}>Role Fit</div>
          <div style={{ fontSize: 32, color: "#6b675e" }}>A Careerswift workspace concept</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#6b675e" }}>
          <span>Product designer</span>
          <span>Not affiliated with Careerswift</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
