import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jejak Pahlawan — Ensiklopedia Sejarah & Pahlawan Nasional Indonesia",
    short_name: "Jejak Pahlawan",
    description:
      "Ensiklopedia modern Pahlawan Nasional Republik Indonesia, Hari Ini dalam Sejarah, arsip digital hybrid, cerita sejarah, dan kuis interaktif.",
    start_url: "/",
    display: "standalone",
    background_color: "#D7EEF8",
    theme_color: "#1CB0F6",
    orientation: "portrait-primary",
    lang: "id",
    categories: ["education", "books", "reference"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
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
