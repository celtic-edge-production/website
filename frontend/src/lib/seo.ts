import "server-only";
import type { Metadata } from "next";
import type { ImageAsset } from "@/content";
import { getPathname, type Href } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { env } from "@/lib/env";

/** URL publique localisée d'une page (ex. `/en/games/projet-01`). */
export function localizedPath(locale: AppLocale, href: Href): string {
  return getPathname({ locale, href });
}

/** URL absolue (canonical, sitemap, JSON-LD). */
export function absoluteUrl(path: string): string {
  return new URL(path, env.siteUrl).toString();
}

/**
 * Construit canonical + hreflang (dont x-default) pour une page donnée.
 * À appeler dans le `generateMetadata` de chaque page.
 */
export function buildAlternates(locale: AppLocale, href: Href): Metadata["alternates"] {
  const languages = Object.fromEntries(routing.locales.map((l) => [l, localizedPath(l, href)]));

  return {
    canonical: localizedPath(locale, href),
    languages: {
      ...languages,
      "x-default": localizedPath(routing.defaultLocale, href),
    },
  };
}

interface PageMetadataInput {
  locale: AppLocale;
  href: Href;
  title: string;
  description: string;
  /** Image de partage (URL absolue ou relative au site) */
  image?: { url: string; width?: number; height?: number; alt?: string } | null;
  type?: "website" | "article";
  /** Titre affiché tel quel, sans le suffixe « | Celtic Edge » */
  absoluteTitle?: boolean;
}

/** Métadonnées complètes d'une page : titre, description, alternates, Open Graph, Twitter. */
export function buildPageMetadata({
  locale,
  href,
  title,
  description,
  image,
  type = "website",
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const url = localizedPath(locale, href);
  const images = image ? [image] : undefined;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: buildAlternates(locale, href),
    openGraph: { type, url, title, description, images },
    twitter: { title, description, images: images?.map((i) => i.url) },
  };
}

/** Image de partage Open Graph à partir d'une image de contenu. */
export function shareImage(image: ImageAsset | null | undefined): PageMetadataInput["image"] {
  if (!image) return null;
  // URL publique : lue par les réseaux sociaux et les moteurs, pas par le serveur du site
  const url = image.href ?? (typeof image.src === "string" ? image.src : image.src.src);
  return { url, alt: image.alt, width: image.width, height: image.height };
}
