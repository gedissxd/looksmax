import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Looksmax: your 30-day glow-up plan",
    short_name: "Looksmax",
    description: "A personal 30-day plan for skin, hair, body, grooming and style, with an AI coach.",
    start_url: "/plan",
    scope: "/",
    display: "standalone",
    background_color: "#060b20",
    theme_color: "#060b20",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
