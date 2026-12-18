import { ImageResponse } from "next/og";

export const runtime = "nodejs";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";
export const alt = "StoryFlow | AI Inspired English Learning";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background:
            "radial-gradient(circle at 10% 20%, rgba(253, 247, 222, 1) 0%, rgba(225, 239, 255, 1) 50%, rgba(232, 245, 234, 1) 100%)",
          color: "#1c4b73",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              border: "2px solid rgba(28, 75, 115, 0.2)",
              borderRadius: "999px",
              padding: "10px 22px",
              fontSize: 24,
              letterSpacing: 3,
              textTransform: "uppercase",
            }}
          >
            Daily English Reflection
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1.02 }}>StoryFlow</div>
            <div style={{ fontSize: 48, color: "#315f46" }}>AI Inspired English Learning</div>
          </div>
          <div style={{ fontSize: 30, maxWidth: "92%", lineHeight: 1.35, color: "#2e5c86" }}>
            Cinematic daily stories that build reading confidence, emotional intelligence, and communication maturity.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 28,
            color: "#315f46",
          }}
        >
          <div>Start Learning Free</div>
          <div>learning-english-two.vercel.app</div>
        </div>
      </div>
    ),
    size,
  );
}
