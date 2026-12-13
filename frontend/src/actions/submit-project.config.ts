/** Règles du formulaire de soumission, partagées client / serveur (et alignées sur Strapi). */
export const PROJECT_TYPES = ["game", "adaptation", "prototype", "collaboration", "other"] as const;

export const SUBMISSION_LIMITS = {
  minDescription: 80,
  maxFiles: 3,
  /** 10 Mo par fichier (limite identique côté Strapi) */
  maxFileSize: 10 * 1024 * 1024,
  mimeTypes: [
    "application/pdf",
    "application/zip",
    "application/x-zip-compressed",
    "image/png",
    "image/jpeg",
  ],
  accept: ".pdf,.zip,.png,.jpg,.jpeg",
} as const;
