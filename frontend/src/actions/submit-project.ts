"use server";

import { getTranslations } from "next-intl/server";
import { z } from "zod";
import { env } from "@/lib/env";
import { sendMails } from "@/lib/mail/mailjet";
import { submissionAckMail, submissionStudioMail } from "@/lib/mail/templates";
import { submitProject as sendToStrapi } from "@/lib/strapi/write";
import {
  checked,
  formLocale,
  isHoneypotFilled,
  text,
  tooManyRequests,
  type FormState,
} from "./shared";
import { PROJECT_TYPES, SUBMISSION_LIMITS } from "./submit-project.config";

export type SubmitField =
  | "name"
  | "email"
  | "studio"
  | "type"
  | "description"
  | "link"
  | "attachments"
  | "rights"
  | "consent";
export type SubmitState = FormState<SubmitField>;

/**
 * Dépôt d'un projet : validation, enregistrement dans Strapi (champs + pièces jointes), puis
 * e-mails au studio et au porteur du projet. Fonctionne aussi sans JavaScript.
 */
export async function submitProject(
  _previous: SubmitState,
  formData: FormData,
): Promise<SubmitState> {
  const locale = formLocale(formData);
  const [t, tForm] = await Promise.all([
    getTranslations({ locale, namespace: "SubmitPage.form" }),
    getTranslations({ locale, namespace: "Forms" }),
  ]);

  const values = {
    name: text(formData, "name"),
    email: text(formData, "email"),
    studio: text(formData, "studio"),
    type: text(formData, "type"),
    description: text(formData, "description"),
    link: text(formData, "link"),
  };
  if (isHoneypotFilled(formData)) return { status: "success" };

  // Un champ fichier vide envoie un File de taille 0 : on l'ignore
  const files = formData
    .getAll("attachments")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const errors: SubmitState["errors"] = {};
  if (!values.name) errors.name = tForm("errors.name");
  if (!values.email) errors.email = tForm("errors.emailRequired");
  else if (!z.email().safeParse(values.email).success) errors.email = tForm("errors.emailInvalid");
  if (!(PROJECT_TYPES as readonly string[]).includes(values.type)) errors.type = t("errors.type");
  if (!values.description) errors.description = t("errors.description");
  else if (values.description.length < SUBMISSION_LIMITS.minDescription)
    errors.description = t("errors.descriptionLength", { min: SUBMISSION_LIMITS.minDescription });
  if (values.link && !z.url({ protocol: /^https?$/ }).safeParse(values.link).success)
    errors.link = t("errors.link");
  if (files.length > SUBMISSION_LIMITS.maxFiles)
    errors.attachments = t("errors.fileCount", { max: SUBMISSION_LIMITS.maxFiles });
  else if (files.some((f) => f.size > SUBMISSION_LIMITS.maxFileSize))
    errors.attachments = t("errors.fileSize", { max: SUBMISSION_LIMITS.maxFileSize / 1024 / 1024 });
  else if (files.some((f) => !(SUBMISSION_LIMITS.mimeTypes as readonly string[]).includes(f.type)))
    errors.attachments = t("errors.fileType");
  if (!checked(formData, "rights")) errors.rights = t("errors.rights");
  if (!checked(formData, "consent")) errors.consent = tForm("errors.consent");

  if (Object.keys(errors).length > 0) return { status: "error", errors, values };

  if (await tooManyRequests("submit-project")) {
    return { status: "error", message: tForm("errors.rateLimit"), values };
  }

  const payload = new FormData();
  payload.set("fullName", values.name);
  payload.set("email", values.email.toLowerCase());
  payload.set("projectType", values.type);
  payload.set("description", values.description);
  payload.set("language", locale);
  if (values.studio) payload.set("studio", values.studio);
  if (values.link) payload.set("presentationUrl", values.link);
  for (const file of files) payload.append("attachments", file, file.name);

  let documentId: string;
  try {
    documentId = (await sendToStrapi(payload)).data.documentId;
  } catch (error) {
    console.error("[submit-project]", error);
    return { status: "error", message: tForm("errors.server"), values };
  }

  // Le projet est enregistré : un échec d'envoi des e-mails n'annule pas le dépôt
  await notifySubmission({
    ...values,
    email: values.email.toLowerCase(),
    attachments: files.map((f) => f.name),
    locale,
    documentId,
  });
  return { status: "success" };
}

async function notifySubmission(input: Parameters<typeof submissionStudioMail>[0]) {
  const results = await Promise.allSettled([
    submissionStudioMail(input).then((mail) =>
      sendMails([
        {
          ...mail,
          to: { email: env.mail.studioTo },
          replyTo: { email: input.email, name: input.name },
          customId: "submission-studio",
        },
      ]),
    ),
    submissionAckMail(input).then((mail) =>
      sendMails([
        {
          ...mail,
          to: { email: input.email },
          replyTo: { email: env.mail.studioTo },
          customId: "submission-ack",
        },
      ]),
    ),
  ]);
  for (const result of results) {
    if (result.status === "rejected") console.error("[submit-project] e-mail", result.reason);
  }
}
