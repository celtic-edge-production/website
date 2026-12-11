import { defineRouting } from "next-intl/routing";

/**
 * Source de vérité unique pour les langues et les URLs du site.
 *
 * - Ajouter une langue : l'ajouter dans `locales` + chaque entrée de `pathnames`,
 *   créer `messages/<locale>.json` et activer la locale dans Strapi.
 * - Ajouter une page : créer le dossier dans `app/[locale]/` (nom = clé interne ci-dessous)
 *   et déclarer ses URLs traduites ici.
 */
export const routing = defineRouting({
  locales: ["fr", "en"],
  defaultLocale: "fr",
  // Toutes les URLs sont préfixées (/fr, /en) : chemins statiques prévisibles et hreflang propres.
  localePrefix: "always",
  // Clé = chemin interne (dossier dans app/[locale]) ; valeur = URL publique par langue.
  pathnames: {
    "/": "/",
    "/jeux": { fr: "/jeux", en: "/games" },
    "/jeux/[slug]": { fr: "/jeux/[slug]", en: "/games/[slug]" },
    "/studio": "/studio",
    "/editeurs": { fr: "/editeurs", en: "/publishers" },
    "/blog": "/blog",
    "/blog/[slug]": "/blog/[slug]",
    "/soumettre": { fr: "/soumettre", en: "/submit" },
    "/contact": "/contact",
    "/mentions-legales": { fr: "/mentions-legales", en: "/legal-notice" },
    "/confidentialite": { fr: "/confidentialite", en: "/privacy-policy" },
    // Résultat du lien de confirmation d'inscription (pages non indexées)
    "/newsletter/confirmation": { fr: "/newsletter/confirmation", en: "/newsletter/confirmed" },
    "/newsletter/erreur": { fr: "/newsletter/erreur", en: "/newsletter/error" },
  },
});

export type AppLocale = (typeof routing.locales)[number];
export type AppPathname = keyof typeof routing.pathnames;
