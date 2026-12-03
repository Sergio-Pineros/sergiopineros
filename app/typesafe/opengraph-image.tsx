import { ImageResponse } from "next/og";
export const alt =
  "Confidence Tool, an unofficial TypeSafe AI concept by Sergio Piñeros";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        background: "#1e1e1e",
        color: "white",
        padding: 56,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", fontSize: 30 }}>
        TypeSafe AI / Unofficial concept
      </div>
      <div style={{ display: "flex", fontSize: 110, letterSpacing: -6 }}>
        Sure enough for prod.
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          color: "#f386a1",
          fontSize: 34,
        }}
      >
        <span>Sergio Piñeros</span>
        <span>Jev / p = 0.93</span>
      </div>
    </div>,
    size,
  );
}
