import "server-only";
import { env } from "@/lib/env";
import { addContactToList, MailError } from "@/lib/mail/mailjet";
import type { NewsletterRequest } from "./token";

/** Propriété de contact Mailjet portant la langue (créée par le script de configuration). */
export const LANGUAGE_PROPERTY = "langue";

/** Inscrit l'adresse confirmée à la liste Mailjet « Actualités ». */
export async function subscribeConfirmed(request: NewsletterRequest): Promise<void> {
  const listId = env.mail.listNewsId;
  if (!listId) {
    if (process.env.NODE_ENV === "production") {
      throw new MailError("MAILJET_LIST_NEWS_ID non configuré.");
    }
    console.info(`[mail:journal] inscription (sans liste configurée) : ${request.email}`);
    return;
  }

  await addContactToList(listId, {
    email: request.email,
    properties: { [LANGUAGE_PROPERTY]: request.locale },
  });
}
