import { ImageResponse } from "next/og";
import { site } from "@/data/site";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

// Favicon generated from your initials in src/data/site.ts.
export default function Icon() {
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
          borderRadius: 16,
          color: "#fff",
          fontSize: 30,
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
