"use server";

import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { sendMails } from "@/lib/mail/mailjet";
import { contactAckMail, contactStudioMail } from "@/lib/mail/templates";
import { CONTACT_LIMITS, CONTACT_SUBJECTS } from "./contact.config";
import {
  checked,
  formLocale,
  isHoneypotFilled,
  text,
  tooManyRequests,
  type FormState,
} from "./shared";

export type ContactField = "name" | "email" | "subject" | "message" | "consent";
export type ContactState = FormState<ContactField>;

/**
 * Formulaire de contact : e-mail au studio (« Répondre » écrit au visiteur) puis accusé de
 * réception au visiteur. Fonctionne aussi sans JavaScript.
 */
export async function sendContactMessage(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const locale = formLocale(formData);
  const [t, tForm] = await Promise.all([
    getTranslations({ locale, namespace: "ContactPage.form" }),
    getTranslations({ locale, namespace: "Forms" }),
  ]);

  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    subject: text(formData, "subject"),
    message: text(formData, "message"),
  };
  if (isHoneypotFilled(formData)) return { status: "success" };

  const errors: ContactState["errors"] = {};
  if (!values.name) errors.name = tForm("errors.name");
  else if (values.name.length > CONTACT_LIMITS.maxName)
    errors.name = tForm("errors.nameLength", { max: CONTACT_LIMITS.maxName });
  if (!values.email) errors.email = tForm("errors.emailRequired");
  else if (!z.email().safeParse(values.email).success) errors.email = tForm("errors.emailInvalid");
  if (!(CONTACT_SUBJECTS as readonly string[]).includes(values.subject))
    errors.subject = t("errors.subject");
  if (!values.message) errors.message = t("errors.message");
  else if (values.message.length > CONTACT_LIMITS.maxMessage)
    errors.message = t("errors.messageLength", { max: CONTACT_LIMITS.maxMessage });
  if (!checked(formData, "consent")) errors.consent = tForm("errors.consent");

  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  if (await tooManyRequests("contact")) {
    return { status: "error", message: tForm("errors.rateLimit"), values };
  }

  const input = { ...values, email: values.email.toLowerCase(), topic: values.subject, locale };

  // 1. Studio : indispensable (c'est le seul enregistrement du message)
  try {
    const mail = await contactStudioMail(input);
    await sendMails([
      {
        ...mail,
        to: { email: env.mail.studioTo },
        replyTo: { email: input.email, name: input.name },
        customId: "contact-studio",
      },
    ]);
  } catch (error) {
    console.error("[contact] notification studio", error);
    return { status: "error", message: tForm("errors.server"), values };
  }

  // 2. Accusé de réception : le message est déjà parvenu au studio, un échec ici n'est pas bloquant
  try {
    const ack = await contactAckMail(input);
    await sendMails([
      {
        ...ack,
        to: { email: input.email },
        replyTo: { email: env.mail.studioTo },
        customId: "contact-ack",
      },
    ]);
  } catch (error) {
    console.error("[contact] accusé de réception", error);
  }

  return { status: "success" };
}
