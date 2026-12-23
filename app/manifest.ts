import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Secret Santa — Magical Christmas Surprise",
    short_name: "Secret Santa",
    description:
      "Create personalized Secret Santa Christmas surprises with handwritten secret notes, encrypted shareable links, and a photo reconstruction reveal.",
    start_url: "/",
    display: "standalone",
    background_color: "#16092b",
    theme_color: "#16092b",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
