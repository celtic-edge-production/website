import type { SocialPlatform } from "@/content/models";

/** Informations globales du studio (futur single type Strapi `global`). */
export const siteConfig = {
  name: "Celtic Edge",
  emails: {
    general: "bonjour@celtic-edge.fr",
    press: "presse@celtic-edge.fr",
  },
  /** Réseaux du studio (footer, page contact). `#` = compte pas encore créé. */
  socials: [
    { platform: "x", url: "#" },
    { platform: "bluesky", url: "#" },
    { platform: "instagram", url: "#" },
    { platform: "tiktok", url: "#" },
    { platform: "linkedin", url: "#" },
    { platform: "reddit", url: "#" },
  ] satisfies { platform: SocialPlatform; url: string }[],
} as const;

/** Libellés des réseaux (noms de marque, identiques dans toutes les langues). */
export const socialLabels: Record<SocialPlatform, string> = {
  portfolio: "Portfolio",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  facebook: "Facebook",
  x: "X",
  bluesky: "Bluesky",
  tiktok: "TikTok",
  reddit: "Reddit",
  github: "GitHub",
};
