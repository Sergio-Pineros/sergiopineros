import { ImageResponse } from "next/og";

export const alt = "Sergio Piñeros for Konrad Group, Associate UI/UX Designer in New York";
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
          background: "#090A0A",
          color: "#F4F6F7",
          padding: "64px 72px",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em" }}>
            Sergio Piñeros
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.28em",
              textTransform: "uppercase",
            }}
          >
            KONRAD
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 20,
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#8D9499",
              marginBottom: 18,
            }}
          >
            Associate UI/UX Designer · New York
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 72,
              fontWeight: 500,
              letterSpacing: "-0.05em",
              lineHeight: 0.95,
            }}
          >
            <span>I design products</span>
            <span>clients ship.</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", color: "#8D9499", fontSize: 22 }}>
          <span>Sergio & Co. · SAVRON · NxtSeat</span>
          <span style={{ color: "#429FDD" }}>sergiopineros.com/konrad</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
