/** Sujets du formulaire de contact (libellés : `ContactPage.form.subjects`). */
export const CONTACT_SUBJECTS = [
  "general",
  "press",
  "collaboration",
  "recruitment",
  "other",
] as const;

export const CONTACT_LIMITS = {
  maxName: 100,
  maxMessage: 5000,
} as const;
