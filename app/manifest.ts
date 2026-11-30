import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, THEME_COLOR } from "@/lib/seo";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CVplace by Prosperis",
    short_name: "CVplace",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: THEME_COLOR,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
