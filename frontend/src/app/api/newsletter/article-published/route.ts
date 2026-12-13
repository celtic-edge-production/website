import { timingSafeEqual } from "node:crypto";
import { env } from "@/lib/env";
import { announceArticle, isAnnounceLocale } from "@/lib/newsletter/announce";

/**
 * Webhook Strapi (Settings → Webhooks, événement « Entry · Publish ») : annonce un article
 * publié aux abonnés « Actualités » de la newsletter (campagne Mailjet, envoi immédiat).
 * Les garde-fous (case décochée, article ancien, déjà annoncé) sont dans `announceArticle`.
 *
 * Désactivé tant que NEWSLETTER_WEBHOOK_SECRET n'est pas défini.
 * Header attendu : `x-webhook-secret: <NEWSLETTER_WEBHOOK_SECRET>`
 */

interface StrapiWebhook {
  event?: string;
  uid?: string;
  entry?: { documentId?: string; locale?: string | null };
}

const ARTICLE_UID = "api::article.article";

function isAuthorized(header: string | null, secret: string): boolean {
  if (!header) return false;
  const received = Buffer.from(header);
  const expected = Buffer.from(secret);
  return received.length === expected.length && timingSafeEqual(received, expected);
}

export async function POST(request: Request) {
  const secret = env.mail.announceWebhookSecret;
  if (!secret) {
    return Response.json({ status: "disabled" }, { status: 404 });
  }
  if (!isAuthorized(request.headers.get("x-webhook-secret"), secret)) {
    return Response.json({ status: "unauthorized" }, { status: 401 });
  }

  const payload = (await request.json().catch(() => null)) as StrapiWebhook | null;
  // Autres événements / contenus : ignorés sans erreur (le webhook peut être partagé)
  if (payload?.event !== "entry.publish" || payload.uid !== ARTICLE_UID) {
    return Response.json({ status: "ignored" });
  }

  const documentId = payload.entry?.documentId;
  const locale = payload.entry?.locale;
  if (!documentId || !isAnnounceLocale(locale)) {
    return Response.json(
      { status: "invalid", reason: "documentId ou locale manquant" },
      { status: 400 },
    );
  }

  try {
    const result = await announceArticle(documentId, locale);
    console.info(`[newsletter:annonce] ${documentId} (${locale}) →`, result);
    return Response.json(result);
  } catch (error) {
    console.error(`[newsletter:annonce] ${documentId} (${locale}) : échec`, error);
    return Response.json({ status: "error", message: (error as Error).message }, { status: 500 });
  }
}
