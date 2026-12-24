import { ImageResponse } from "next/og";

export const alt = "Sergio Piñeros for Porter, Product Engineer application";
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
          background: "#ffffff",
          color: "#000000",
          fontFamily: "Arial, Helvetica, sans-serif",
        }}
      >
        <div style={{ width: 148, height: "100%", background: "#ffea4b" }} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            flex: 1,
            padding: "64px 72px",
          }}
        >
          <div style={{ display: "flex", fontSize: 28, letterSpacing: "0.08em", textTransform: "uppercase" }}>
            Product Engineer
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", fontSize: 76, fontWeight: 500, letterSpacing: "-0.03em", lineHeight: 1 }}>
              Sergio Piñeros
            </div>
            <div style={{ display: "flex", fontSize: 42, marginTop: 16 }}>for Porter</div>
          </div>
          <div style={{ display: "flex", fontSize: 24 }}>Independent concept. Not affiliated with Porter.</div>
        </div>
      </div>
    ),
    { ...size },
  );
}
