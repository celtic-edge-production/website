import "server-only";
import { env } from "@/lib/env";
import { addContactToList, MailError } from "@/lib/mail/mailjet";
import type { NewsletterRequest } from "./token";

/** Propriété de contact Mailjet portant la langue (créée par le script de configuration). */
export const LANGUAGE_PROPERTY = "langue";

/** Inscrit l'adresse confirmée aux listes Mailjet choisies (« Offres » et/ou « Actualités »). */
export async function subscribeConfirmed(request: NewsletterRequest): Promise<void> {
  const lists = [
    request.offers && env.mail.listOffersId,
    request.news && env.mail.listNewsId,
  ].filter((id): id is number => typeof id === "number");

  const expected = Number(request.offers) + Number(request.news);
  if (lists.length < expected && process.env.NODE_ENV === "production") {
    throw new MailError("MAILJET_LIST_OFFERS_ID / MAILJET_LIST_NEWS_ID non configurés.");
  }

  for (const listId of lists) {
    await addContactToList(listId, {
      email: request.email,
      properties: { [LANGUAGE_PROPERTY]: request.locale },
    });
  }
}
