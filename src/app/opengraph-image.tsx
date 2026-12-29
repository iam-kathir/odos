import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#101010",
          color: "#F5F0E8",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          border: "2px solid rgba(244, 119, 53, 0.35)",
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: "0.22em",
            color: "#F47735",
            textTransform: "uppercase",
          }}
        >
          EDC · Coimbatore Institute of Technology
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 84, fontWeight: 800, lineHeight: 1 }}>
            One Day, One Startup.
          </div>
          <div style={{ fontSize: 30, color: "#A5A19A" }}>
            Every idea has a story.
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}
