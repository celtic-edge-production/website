"use client";

import { useTranslations } from "next-intl";
import { useId } from "react";
import { subscribeNewsletter, type NewsletterField } from "@/actions/newsletter";
import { Button } from "@/components/ui/button";
import { Checkbox, Input } from "@/components/ui/form";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { FormExtras, FormMessage } from "./form-extras";
import { useActionForm } from "./use-action-form";
import { isEmail } from "./validation";

/**
 * Inscription à la newsletter (Mailjet, double opt-in : un e-mail de confirmation est envoyé).
 * - `compact` (pied de page) : e-mail seul, abonnement aux actualités
 * - `full` (accueil) : choix des contenus (offres, actualités) + mention RGPD
 */
export function NewsletterForm({ variant = "compact" }: { variant?: "compact" | "full" }) {
  const t = useTranslations("Newsletter");
  const id = useId();
  const full = variant === "full";

  const { state, formAction, pending, errors, onSubmit, field, formRef } =
    useActionForm<NewsletterField>(subscribeNewsletter, (data) => ({
      email: isEmail(String(data.get("email") ?? "")) ? undefined : t("errors.email"),
      topics: full && !data.get("offers") && !data.get("news") ? t("errors.topics") : undefined,
    }));

  if (state.status === "success") {
    return (
      <p
        role="status"
        className={cn(
          "font-display tracking-[0.15em] text-teal",
          full
            ? "border border-teal/30 bg-teal/5 px-5 py-4 text-xs uppercase chamfer-8"
            : "text-xs",
        )}
      >
        ✦ {t("success")}
      </p>
    );
  }

  const emailError = errors.email ?? errors.topics;

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={onSubmit}
      noValidate
      className={cn("relative", !full && "space-y-2.5")}
    >
      <FormExtras />
      {/* Pied de page : pas de choix affiché, abonnement aux actualités */}
      {!full && <input type="hidden" name="news" value="on" />}

      <div className={cn("flex flex-col gap-2.5", full && "mb-5 sm:flex-row")}>
        <label htmlFor={`${id}-email`} className="sr-only">
          {t("emailLabel")}
        </label>
        <Input
          {...field("email", `${id}-email`)}
          type="email"
          autoComplete="email"
          required
          placeholder={t("emailPlaceholder")}
          aria-describedby={emailError ? `${id}-error` : undefined}
          className={cn(full && "flex-1")}
        />
        <Button type="submit" disabled={pending} className={cn(!full && "w-full")}>
          {full ? t("subscribeFull") : t("subscribe")}
        </Button>
      </div>

      {full && (
        <fieldset
          className="mb-5 space-y-3 text-left"
          aria-invalid={errors.topics ? true : undefined}
        >
          <legend className="sr-only">{t("topicsLegend")}</legend>
          <Checkbox id={`${id}-offers`} name="offers" label={t("topics.offers")} />
          <Checkbox id={`${id}-news`} name="news" label={t("topics.news")} />
        </fieldset>
      )}

      {emailError && (
        <p id={`${id}-error`} className="mb-3 text-xs text-copper" role="alert">
          {emailError}
        </p>
      )}
      <FormMessage message={state.message} />

      {full && (
        <p className="mt-3 text-[9px] leading-relaxed text-mist/32">
          {t.rich("legal", {
            link: (chunks) => (
              <Link
                href="/confidentialite"
                className="text-teal/60 underline underline-offset-2 hover:text-teal"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      )}
    </form>
  );
}
