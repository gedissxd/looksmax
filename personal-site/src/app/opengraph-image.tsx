import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const alt = `${site.name}: ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The social preview image (shown when the link is shared). Generated at build
// time from src/data/site.ts, so it stays in sync with your content.
export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#0b0b0f",
          backgroundImage: "radial-gradient(circle at 80% 0%, rgba(124,92,255,0.45), transparent 55%)",
          color: "#ededed",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: "#6d4aff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 34,
              color: "#fff",
            }}
          >
            {site.initials}
          </div>
          <div style={{ fontSize: 28, color: "#a1a1aa" }}>{site.role}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, letterSpacing: -3, lineHeight: 1 }}>{site.name}</div>
          <div style={{ fontSize: 40, marginTop: 28, color: "#d4d4d8", maxWidth: 950 }}>{site.pitch}</div>
        </div>
        <div style={{ display: "flex", height: 8, width: 160, borderRadius: 4, background: "#7c5cff" }} />
      </div>
    ),
    size,
  );
}
