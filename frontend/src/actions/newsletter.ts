"use server";

import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { sendMails } from "@/lib/mail/mailjet";
import { newsletterConfirmMail } from "@/lib/mail/templates";
import { createConfirmationToken, TOKEN_VALIDITY_HOURS } from "@/lib/newsletter/token";
import {
  checked,
  formLocale,
  isHoneypotFilled,
  text,
  tooManyRequests,
  type FormState,
} from "./shared";

export type NewsletterField = "email" | "topics";
export type NewsletterState = FormState<NewsletterField>;

/**
 * Inscription à la newsletter (pied de page et accueil), en double opt-in : envoie un e-mail
 * contenant un lien signé ; l'adresse n'est ajoutée aux listes Mailjet qu'au clic sur ce lien
 * (`app/api/newsletter/confirm`). Fonctionne aussi sans JavaScript.
 */
export async function subscribeNewsletter(
  _previous: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const locale = formLocale(formData);
  const t = await getTranslations({ locale, namespace: "Newsletter" });

  const values = { email: text(formData, "email") };
  // Robot détecté : on simule un succès sans rien envoyer
  if (isHoneypotFilled(formData)) return { status: "success" };

  const request = {
    email: values.email.toLowerCase(),
    offers: checked(formData, "offers"),
    news: checked(formData, "news"),
    locale,
  };

  const errors: NewsletterState["errors"] = {};
  if (!z.email().safeParse(request.email).success) errors.email = t("errors.email");
  if (!request.offers && !request.news) errors.topics = t("errors.topics");
  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  if (await tooManyRequests("newsletter")) {
    return { status: "error", message: t("errors.rateLimit"), values };
  }

  try {
    const confirmUrl = new URL("/api/newsletter/confirm", env.siteUrl);
    confirmUrl.searchParams.set("token", createConfirmationToken(request));
    const mail = await newsletterConfirmMail({
      locale,
      confirmUrl: confirmUrl.toString(),
      topics: [
        ...(request.offers ? ["offers" as const] : []),
        ...(request.news ? ["news" as const] : []),
      ],
      validityHours: TOKEN_VALIDITY_HOURS,
    });
    await sendMails([{ ...mail, to: { email: request.email }, customId: "newsletter-confirm" }]);
    return { status: "success" };
  } catch (error) {
    console.error("[newsletter]", error);
    return { status: "error", message: t("errors.server"), values };
  }
}
