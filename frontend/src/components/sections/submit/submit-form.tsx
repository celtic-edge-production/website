"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { submitProject, type SubmitField } from "@/actions/submit-project";
import { PROJECT_TYPES, SUBMISSION_LIMITS } from "@/actions/submit-project.config";
import { UploadIcon } from "@/components/brand/icons";
import { FormExtras, FormMessage } from "@/components/forms/form-extras";
import { FormSuccess } from "@/components/forms/form-success";
import { useActionForm } from "@/components/forms/use-action-form";
import { isEmail, isHttpUrl } from "@/components/forms/validation";
import { Button } from "@/components/ui/button";
import { Checkbox, FormField, Input, NativeSelect, Textarea } from "@/components/ui/form";
import { Link } from "@/i18n/navigation";

const MB = 1024 * 1024;

/**
 * Formulaire « Soumettre un projet » : enregistré dans Strapi (« Projet soumis »).
 * Après un envoi réussi, « Soumettre un autre projet » remonte un formulaire neuf (nouvelle clé) :
 * l'état d'une Server Action ne peut pas être remis à zéro autrement.
 */
export function SubmitForm() {
  const [formKey, setFormKey] = useState(0);
  return <ProjectForm key={formKey} reset={() => setFormKey((k) => k + 1)} />;
}

function ProjectForm({ reset }: { reset: () => void }) {
  const t = useTranslations("SubmitPage.form");
  const tForm = useTranslations("Forms");
  const [descriptionLength, setDescriptionLength] = useState(0);
  const [fileNames, setFileNames] = useState<string[]>([]);

  const { state, formAction, pending, errors, onSubmit, field, formRef } =
    useActionForm<SubmitField>(submitProject, (data) => {
      const files = data
        .getAll("attachments")
        .filter((f): f is File => f instanceof File && f.size > 0);
      const email = String(data.get("email") ?? "").trim();
      const description = String(data.get("description") ?? "").trim();
      return {
        name: String(data.get("name") ?? "").trim() ? undefined : tForm("errors.name"),
        email: !email
          ? tForm("errors.emailRequired")
          : isEmail(email)
            ? undefined
            : tForm("errors.emailInvalid"),
        type: data.get("type") ? undefined : t("errors.type"),
        description: !description
          ? t("errors.description")
          : description.length < SUBMISSION_LIMITS.minDescription
            ? t("errors.descriptionLength", { min: SUBMISSION_LIMITS.minDescription })
            : undefined,
        link: isHttpUrl(String(data.get("link") ?? "").trim()) ? undefined : t("errors.link"),
        attachments:
          files.length > SUBMISSION_LIMITS.maxFiles
            ? t("errors.fileCount", { max: SUBMISSION_LIMITS.maxFiles })
            : files.some((f) => f.size > SUBMISSION_LIMITS.maxFileSize)
              ? t("errors.fileSize", { max: SUBMISSION_LIMITS.maxFileSize / MB })
              : undefined,
        rights: data.get("rights") ? undefined : t("errors.rights"),
        consent: data.get("consent") ? undefined : tForm("errors.consent"),
      };
    });

  // La confirmation est bien plus courte que le formulaire : sans remonter, c'est la FAQ qui se
  // retrouve sous les yeux
  useEffect(() => {
    if (state.status === "success") document.getElementById("projet")?.scrollIntoView();
  }, [state.status]);

  if (state.status === "success") {
    return (
      <FormSuccess
        title={t("success.title")}
        action={
          <div className="flex flex-wrap items-center justify-center gap-6">
            <Button type="button" onClick={reset}>
              {t("success.again")}
            </Button>
            <Link
              href="/"
              className="font-display text-xs tracking-[0.2em] text-teal uppercase transition-colors hover:text-teal-light"
            >
              {t("success.back")}
            </Link>
          </div>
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
        <FormField label={tForm("name")} htmlFor="sub-name" required error={errors.name}>
          <Input
            {...field("name", "sub-name")}
            autoComplete="name"
            placeholder={tForm("namePlaceholder")}
          />
        </FormField>
        <FormField label={tForm("email")} htmlFor="sub-email" required error={errors.email}>
          <Input
            {...field("email", "sub-email")}
            type="email"
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
          />
        </FormField>
      </div>

      <FormField label={t("studio")} htmlFor="sub-studio">
        <Input
          {...field("studio", "sub-studio")}
          autoComplete="organization"
          placeholder={t("studioPlaceholder")}
        />
      </FormField>

      <FormField label={t("type")} htmlFor="sub-type" required error={errors.type}>
        <NativeSelect {...field("type", "sub-type")}>
          <option value="">{tForm("selectPlaceholder")}</option>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`types.${type}`)}
            </option>
          ))}
        </NativeSelect>
      </FormField>

      <FormField
        label={t("description")}
        htmlFor="sub-desc"
        required
        error={errors.description}
        hint={t("descriptionCounter", {
          count: descriptionLength,
          min: SUBMISSION_LIMITS.minDescription,
        })}
      >
        <Textarea
          {...field("description", "sub-desc")}
          rows={6}
          onChange={(e) => setDescriptionLength(e.target.value.trim().length)}
          placeholder={t("descriptionPlaceholder")}
        />
      </FormField>

      <FormField label={t("link")} htmlFor="sub-link" error={errors.link}>
        <Input {...field("link", "sub-link")} type="url" placeholder={t("linkPlaceholder")} />
      </FormField>

      <div>
        <span className="mb-2 block font-display text-xs tracking-[0.2em] text-mist/55 uppercase">
          {t("files")}
        </span>
        <label
          htmlFor="sub-file"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed border-copper/22 bg-surface/50 px-4 py-6 text-center transition-colors duration-200 chamfer-8 focus-within:border-teal/50 hover:border-teal/35"
        >
          <span className="flex items-center gap-3">
            <UploadIcon className="text-mist/35" />
            <span className="font-display text-xs tracking-[0.2em] text-mist/50 uppercase">
              {t("filesHint")}
            </span>
          </span>
          <span className="text-xs text-mist/35">
            {fileNames.length > 0
              ? fileNames.join(" · ")
              : t("filesRules", {
                  max: SUBMISSION_LIMITS.maxFiles,
                  size: SUBMISSION_LIMITS.maxFileSize / MB,
                })}
          </span>
          <input
            id="sub-file"
            name="attachments"
            type="file"
            multiple
            className="sr-only"
            accept={SUBMISSION_LIMITS.accept}
            aria-invalid={errors.attachments ? true : undefined}
            aria-describedby={errors.attachments ? "sub-file-error" : undefined}
            onChange={(e) => setFileNames([...(e.target.files ?? [])].map((f) => f.name))}
          />
        </label>
        {errors.attachments && (
          <p id="sub-file-error" className="mt-1.5 text-xs text-copper" role="alert">
            {errors.attachments}
          </p>
        )}
      </div>

      <p className="border-l-2 border-copper/40 pl-4 text-sm leading-relaxed text-mist italic">
        {t("disclaimer")}
      </p>

      <Checkbox id="sub-rights" name="rights" error={errors.rights} label={t("rightsConfirm")} />

      <Checkbox
        id="sub-consent"
        name="consent"
        error={errors.consent}
        label={tForm.rich("consentSubmit", {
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
