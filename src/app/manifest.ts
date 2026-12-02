import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Webjoy",
    short_name: "Webjoy",
    description: "Bewaar, ontdek, plan en verkoop: alles voor jouw content.",
    start_url: "/home",
    scope: "/",
    display: "standalone",
    background_color: "#F3EFEA",
    theme_color: "#F3EFEA",
    lang: "nl",
    icons: [
      { src: "/pwa/192", sizes: "192x192", type: "image/png" },
      { src: "/pwa/512", sizes: "512x512", type: "image/png" },
      { src: "/pwa/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
