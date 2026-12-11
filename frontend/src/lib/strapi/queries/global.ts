import "server-only";
import type { AppLocale } from "@/i18n/routing";
import { strapiFetch } from "../client";
import type { Global } from "../content-types";

/** Paramètres globaux du site (nom, description, SEO par défaut) pour une locale. */
export async function getGlobal(locale: AppLocale): Promise<Global | null> {
  const response = await strapiFetch<Global>("/global", {
    query: {
      locale,
      populate: {
        defaultSeo: { populate: ["shareImage"] },
        heroVideo: { fields: ["url", "mime"] },
      },
    },
    tags: ["strapi:global"],
  });
  return response?.data ?? null;
}
