import "server-only";
import { siteConfig } from "@/config/site";

/**
 * Variables d'environnement serveur (lues au build pour le SSG).
 * Centralisées ici pour éviter les `process.env.X` dispersés dans le code.
 */
function readUrl(name: string, fallback: string): string {
  // `||` : une variable présente mais vide (`STRAPI_ADMIN_URL=`) prend la valeur par défaut
  const value = process.env[name] || fallback;
  try {
    // Normalise et valide l'URL (sans slash final)
    return new URL(value).toString().replace(/\/$/, "");
  } catch {
    throw new Error(`[env] ${name} n'est pas une URL valide : "${value}"`);
  }
}

export const env = {
  /** URL interne de Strapi utilisée pour récupérer le contenu au build */
  strapiUrl: readUrl("STRAPI_URL", "http://localhost:1337"),
  /** Token Strapi « frontend-read » : lecture du contenu publié (build + rendus à la demande) */
  strapiApiToken: process.env.STRAPI_API_TOKEN || undefined,
  /** Token Strapi « frontend-write » : dépôt de projet. Jamais exposé au navigateur. */
  strapiWriteToken: process.env.STRAPI_WRITE_TOKEN || undefined,
  /** URL publique du site (canonical, hreflang, sitemap, Open Graph) */
  siteUrl: readUrl("NEXT_PUBLIC_SITE_URL", "http://localhost:3000"),
  /** Secret du webhook Strapi → revalidation à la demande (optionnel) */
  revalidateSecret: process.env.REVALIDATE_SECRET || undefined,
  /**
   * URL publique de Strapi, vue par le navigateur : liens vers les médias, images de partage,
   * e-mails (lien « projet soumis », couvertures). Différente de `strapiUrl` si celle-ci est interne.
   */
  strapiAdminUrl: readUrl("STRAPI_ADMIN_URL", process.env.STRAPI_URL || "http://localhost:1337"),

  /** Envoi d'e-mails (Mailjet) — voir documentation/emails.md */
  mail: {
    apiKey: process.env.MAILJET_API_KEY || undefined,
    secretKey: process.env.MAILJET_SECRET_KEY || undefined,
    /** Surcharge de l'URL de l'API (tests uniquement) */
    apiUrl: readUrl("MAILJET_API_URL", "https://api.mailjet.com"),
    /** `true` : Mailjet valide les envois sans les distribuer */
    sandbox: process.env.MAILJET_SANDBOX === "true",
    /** Expéditeur : adresse validée dans Mailjet (domaine authentifié SPF/DKIM) */
    fromEmail: process.env.MAIL_FROM_EMAIL || siteConfig.emails.general,
    fromName: process.env.MAIL_FROM_NAME || siteConfig.name,
    /** Boîte du studio qui reçoit les messages de contact et les projets soumis */
    studioTo: process.env.MAIL_STUDIO_TO || siteConfig.emails.general,
    /** Listes Mailjet de la newsletter (créées par `pnpm --filter frontend mailjet:setup`) */
    listOffersId: Number(process.env.MAILJET_LIST_OFFERS_ID) || undefined,
    listNewsId: Number(process.env.MAILJET_LIST_NEWS_ID) || undefined,
    /** Clé de signature des liens de confirmation d'inscription (32 caractères minimum) */
    newsletterSecret: process.env.NEWSLETTER_TOKEN_SECRET || undefined,
    /** Secret du webhook Strapi « article publié » → annonce aux abonnés (désactivé si vide) */
    announceWebhookSecret: process.env.NEWSLETTER_WEBHOOK_SECRET || undefined,
  },
} as const;
