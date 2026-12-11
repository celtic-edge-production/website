import type { MetadataRoute } from "next";
import { getArticles, getGameSlugs } from "@/content";
import { getPathname, type Href } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";

/** Pages statiques du site. */
const STATIC_ROUTES: Href[] = [
  "/",
  "/jeux",
  "/studio",
  "/editeurs",
  "/blog",
  "/soumettre",
  "/contact",
  "/mentions-legales",
  "/confidentialite",
];

function entry(href: Href, lastModified?: string): MetadataRoute.Sitemap[number] {
  const url = (locale: AppLocale) => `${env.siteUrl}${getPathname({ locale, href })}`;

  return {
    url: url(routing.defaultLocale),
    lastModified,
    alternates: {
      languages: Object.fromEntries(routing.locales.map((locale) => [locale, url(locale)])),
    },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Slugs non localisés (identiques dans toutes les langues) : la langue par défaut suffit
  const [gameSlugs, articles] = await Promise.all([
    getGameSlugs(routing.defaultLocale),
    getArticles(routing.defaultLocale),
  ]);

  return [
    ...STATIC_ROUTES.map((href) => entry(href)),
    ...gameSlugs.map((slug) => entry({ pathname: "/jeux/[slug]", params: { slug } })),
    ...articles.map((a) =>
      entry({ pathname: "/blog/[slug]", params: { slug: a.slug } }, a.updatedAt ?? a.publishedAt),
    ),
  ];
}
