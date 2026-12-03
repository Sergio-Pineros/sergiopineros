import { ImageResponse } from "next/og";

export const alt = "Sergio Piñeros for Method, Design Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  const dots = Array.from({ length: 96 }, (_, index) => {
    const col = index % 16;
    const row = Math.floor(index / 16);
    return { col, row, key: `${col}-${row}` };
  });

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#000b27",
          backgroundImage:
            "radial-gradient(circle at 82% 18%, rgba(87,255,245,0.55), transparent 42%), radial-gradient(circle at 12% 88%, rgba(224,186,255,0.48), transparent 46%), radial-gradient(circle at 70% 80%, rgba(0,153,255,0.35), transparent 40%)",
          color: "#f2f8f9",
          padding: "68px 76px",
          fontFamily: "Arial, Helvetica, sans-serif",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", position: "absolute", inset: 0 }}>
          {dots.map((dot) => (
            <div
              key={dot.key}
              style={{
                position: "absolute",
                left: 36 + dot.col * 74,
                top: 28 + dot.row * 96,
                width: 7,
                height: 7,
                borderRadius: 99,
                background: "rgba(242,248,249,0.28)",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 4, textTransform: "uppercase" }}>
          Design Engineer
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 500, letterSpacing: -2, lineHeight: 1 }}>
            Sergio Piñeros
          </div>
          <div style={{ display: "flex", fontSize: 42, color: "#57fff5" }}>for Method</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "rgba(242,248,249,0.78)" }}>
          Independent concept
        </div>
      </div>
    ),
    { ...size },
  );
}
