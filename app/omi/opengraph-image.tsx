import { ImageResponse } from "next/og";

export const alt = "Sergio × Omi Health: For all the years ahead";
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
          background: "#fdf9ef",
          padding: "64px 72px",
          color: "#594241",
          fontFamily: "ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#7a6664" }}>
          <span>Sergio Piñeros</span>
          <span>Omi Health · A design exploration</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              width: 92,
              height: 92,
              borderRadius: 999,
              border: "8px solid rgba(29,146,252,0.28)",
              boxShadow: "inset 0 0 0 10px #fdf9ef, inset 0 0 0 12px rgba(29,146,252,0.55), inset 0 0 0 22px #fdf9ef, inset 0 0 0 24px #1d92fc",
            }}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 76,
              fontWeight: 300,
              lineHeight: 0.96,
              letterSpacing: "-0.01em",
              color: "#1d92fc",
            }}
          >
            <span>For all the</span>
            <span>years ahead.</span>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#594241" }}>
            {"A little more understanding. A little more care."}
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "#7a6664" }}>
          <span>Designed and built by Sergio Piñeros</span>
          <span>sergiopineros.com/omi</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
