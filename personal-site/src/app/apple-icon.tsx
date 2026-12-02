import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Home-screen icon on iOS, generated from your initials in src/data/site.ts.
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#6d4aff",
          borderRadius: 0,
          color: "#fff",
          fontSize: 80,
          fontWeight: 700,
          letterSpacing: -1,
        }}
      >
        {site.initials}
      </div>
    ),
    size,
  );
}
