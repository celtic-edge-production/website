"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { sendContactMessage, type ContactField } from "@/actions/contact";
import { CONTACT_LIMITS, CONTACT_SUBJECTS } from "@/actions/contact.config";
import { FormExtras, FormMessage } from "@/components/forms/form-extras";
import { FormSuccess } from "@/components/forms/form-success";
import { useActionForm } from "@/components/forms/use-action-form";
import { isEmail } from "@/components/forms/validation";
import { Button } from "@/components/ui/button";
import { Checkbox, FormField, Input, NativeSelect, Textarea } from "@/components/ui/form";
import { Link } from "@/i18n/navigation";

/**
 * Formulaire de contact : envoyé par e-mail au studio (Mailjet), accusé de réception au visiteur.
 * Après un envoi réussi, « Envoyer un autre message » remonte un formulaire neuf (nouvelle clé).
 */
export function ContactForm() {
  const [formKey, setFormKey] = useState(0);
  return <MessageForm key={formKey} reset={() => setFormKey((k) => k + 1)} />;
}

function MessageForm({ reset }: { reset: () => void }) {
  const t = useTranslations("ContactPage.form");
  const tForm = useTranslations("Forms");

  const { state, formAction, pending, errors, onSubmit, field, formRef } =
    useActionForm<ContactField>(sendContactMessage, (data) => {
      const name = String(data.get("name") ?? "").trim();
      const email = String(data.get("email") ?? "").trim();
      const message = String(data.get("message") ?? "").trim();
      return {
        name: !name
          ? tForm("errors.name")
          : name.length > CONTACT_LIMITS.maxName
            ? tForm("errors.nameLength", { max: CONTACT_LIMITS.maxName })
            : undefined,
        email: !email
          ? tForm("errors.emailRequired")
          : isEmail(email)
            ? undefined
            : tForm("errors.emailInvalid"),
        subject: data.get("subject") ? undefined : t("errors.subject"),
        message: !message
          ? t("errors.message")
          : message.length > CONTACT_LIMITS.maxMessage
            ? t("errors.messageLength", { max: CONTACT_LIMITS.maxMessage })
            : undefined,
        consent: data.get("consent") ? undefined : tForm("errors.consent"),
      };
    });

  if (state.status === "success") {
    return (
      <FormSuccess
        title={t("success.title")}
        action={
          <Button type="button" onClick={reset}>
            {t("success.again")}
          </Button>
        }
      >
        {t("success.description")}
      </FormSuccess>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="relative space-y-5"
    >
      <FormExtras />

      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label={t("name")} htmlFor="ct-name" required error={errors.name}>
          <Input
            {...field("name", "ct-name")}
            autoComplete="name"
            maxLength={CONTACT_LIMITS.maxName}
            placeholder={tForm("namePlaceholder")}
          />
        </FormField>
        <FormField label={t("email")} htmlFor="ct-email" required error={errors.email}>
          <Input
            {...field("email", "ct-email")}
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
          />
        </FormField>
      </div>

      <FormField label={t("subject")} htmlFor="ct-subject" required error={errors.subject}>
        <NativeSelect {...field("subject", "ct-subject")}>
          <option value="">{t("subjectPlaceholder")}</option>
          {CONTACT_SUBJECTS.map((subject) => (
            <option key={subject} value={subject}>
              {t(`subjects.${subject}`)}
            </option>
          ))}
        </NativeSelect>
      </FormField>

      <FormField label={t("message")} htmlFor="ct-message" required error={errors.message}>
        <Textarea
          {...field("message", "ct-message")}
          rows={7}
          maxLength={CONTACT_LIMITS.maxMessage}
          placeholder={t("messagePlaceholder")}
        />
      </FormField>

      <Checkbox
        id="ct-consent"
        name="consent"
        error={errors.consent}
        label={tForm.rich("consent", {
          link: (chunks) => (
            <Link
              href="/confidentialite"
              className="text-teal/70 underline underline-offset-2 hover:text-teal"
            >
              {chunks}
            </Link>
          ),
        })}
      />

      <FormMessage message={state.message} />

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? t("submitting") : t("submit")}
      </Button>
    </form>
  );
}
