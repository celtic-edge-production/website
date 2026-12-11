"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { subscribeNewsletter, type NewsletterField } from "@/actions/newsletter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { Link } from "@/i18n/navigation";
import { FormExtras, FormMessage } from "./form-extras";
import { useActionForm } from "./use-action-form";
import { isEmail } from "./validation";

/**
 * Inscription à la newsletter (pied de page). Mailjet, double opt-in : un e-mail de confirmation
 * est envoyé, avec la mention RGPD sous le champ.
 */
export function NewsletterForm() {
  const t = useTranslations("Newsletter");
  const id = useId();

  const { state, formAction, pending, errors, onSubmit, field, formRef } =
    useActionForm<NewsletterField>(subscribeNewsletter, (data) => ({
      email: isEmail(String(data.get("email") ?? "")) ? undefined : t("errors.email"),
    }));

  if (state.status === "success") {
    return (
      <p role="status" className="font-display text-xs tracking-[0.15em] text-teal">
        ✦ {t("success")}
      </p>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className="relative space-y-2.5"
    >
      <FormExtras />
      <label htmlFor={`${id}-email`} className="sr-only">
        {t("emailLabel")}
      </label>
      <Input
        {...field("email", `${id}-email`)}
        type="email"
        autoComplete="email"
        required
        placeholder={t("emailPlaceholder")}
        aria-describedby={errors.email ? `${id}-error` : undefined}
      />
      <Button type="submit" disabled={pending} className="w-full">
        {t("subscribe")}
      </Button>

      {errors.email && (
        <p id={`${id}-error`} className="text-xs text-copper" role="alert">
          {errors.email}
        </p>
      )}
      <FormMessage message={state.message} />

      <p className="text-xs leading-relaxed text-mist/70">
        {t.rich("legal", {
          link: (chunks) => (
            <Link
              href="/confidentialite"
              className="text-teal underline underline-offset-2 hover:text-teal-light"
            >
              {chunks}
            </Link>
          ),
        })}
      </p>
    </form>
  );
}
