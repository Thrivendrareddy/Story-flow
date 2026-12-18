import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StoryFlow",
    short_name: "StoryFlow",
    description:
      "AI Inspired English Learning Platform for daily reading habit, emotional intelligence, and communication maturity.",
    start_url: "/",
    scope: "/",
    id: "/",
    display: "standalone",
    background_color: "#f6f8fb",
    theme_color: "#2f5c7d",
    orientation: "portrait",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
