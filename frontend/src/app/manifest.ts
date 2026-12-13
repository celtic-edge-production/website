import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

/** Manifeste web (icône et couleurs à l'ajout sur l'écran d'accueil d'un téléphone). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.name,
    start_url: "/",
    display: "standalone",
    background_color: "#0d1314",
    theme_color: "#0d1314",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
