import { ImageResponse } from "next/og";

export const alt = "For Prelim: a product design exploration by Sergio Piñeros";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#101010",
          color: "#F8F6F0",
          padding: "72px 80px",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 22,
            color: "#969592",
          }}
        >
          <span>Sergio Piñeros · Portfolio</span>
          <span>Independent exploration</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontSize: 52,
              fontWeight: 500,
              lineHeight: 1.05,
              letterSpacing: "-0.04em",
            }}
          >
            How I would design Prelim’s account opening.
          </div>
          <div
            style={{
              marginTop: 24,
              fontSize: 26,
              color: "#969592",
              maxWidth: 780,
              lineHeight: 1.4,
            }}
          >
            An independent product design exploration for the Prelim Product Designer role.
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center" }}>
          <div
            style={{
              width: 48,
              height: 8,
              background: "#4E63F8",
              borderRadius: 8,
              marginRight: 16,
            }}
          />
          <span style={{ fontSize: 20, color: "#969592" }}>Not affiliated with Prelim</span>
        </div>
      </div>
    ),
    { ...size },
  );
}
