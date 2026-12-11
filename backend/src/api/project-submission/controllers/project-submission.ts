import { factories } from '@strapi/strapi';
import { asEnum, isEmail, isHttpUrl } from '../../../utils/validation';

const UID = 'api::project-submission.project-submission';

/** Limites des pièces jointes (doublées par l'allowlist de types du plugin upload). */
const MAX_FILES = 3;
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_MIME = [
  'application/pdf',
  'application/zip',
  'application/x-zip-compressed',
  'image/png',
  'image/jpeg',
];

interface UploadedFile {
  size: number;
  mimetype?: string | null;
  originalFilename?: string | null;
}

export default factories.createCoreController(UID, ({ strapi }) => ({
  /**
   * POST /api/project-submissions/submit (multipart/form-data)
   * Champs : fullName, email, studio, projectType, description, presentationUrl, language
   * Fichiers : attachments (0 à 3)
   *
   * Seuls les champs du formulaire sont acceptés : statut de traitement et notes internes ne peuvent pas être
   * fixés par l'appelant.
   */
  async submit(ctx) {
    const body = (ctx.request.body ?? {}) as Record<string, unknown>;
    const str = (key: string, max: number) =>
      typeof body[key] === 'string' ? (body[key] as string).trim().slice(0, max) : '';

    const projectType = asEnum(
      body.projectType,
      ['game', 'adaptation', 'prototype', 'collaboration', 'other'] as const,
      null
    );
    const data = {
      fullName: str('fullName', 120),
      email: str('email', 200).toLowerCase(),
      studio: str('studio', 120) || undefined,
      description: str('description', 10_000),
      presentationUrl: str('presentationUrl', 500) || undefined,
      language: asEnum(body.language, ['fr', 'en'] as const, 'fr'),
    };

    if (!data.fullName) return ctx.badRequest('Nom requis.');
    if (!isEmail(data.email)) return ctx.badRequest('Adresse e-mail invalide.');
    if (!projectType) return ctx.badRequest('Type de projet invalide.');
    if (data.description.length < 80) return ctx.badRequest('Description trop courte.');
    if (data.presentationUrl && !isHttpUrl(data.presentationUrl))
      return ctx.badRequest('Lien de présentation invalide.');

    const raw = ctx.request.files?.attachments as UploadedFile | UploadedFile[] | undefined;
    const files = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter((f) => f.size > 0);
    if (files.length > MAX_FILES) return ctx.badRequest(`${MAX_FILES} fichiers maximum.`);
    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) return ctx.badRequest('Fichier trop volumineux (10 Mo max).');
      if (!file.mimetype || !ALLOWED_MIME.includes(file.mimetype))
        return ctx.badRequest('Type de fichier non autorisé (PDF, ZIP, PNG, JPG).');
    }

    const uploaded = files.length
      ? await strapi.plugin('upload').service('upload').upload({ data: {}, files })
      : [];

    const entry = await strapi.documents(UID).create({
      data: {
        ...data,
        projectType,
        attachments: uploaded.map((f: { id: number }) => f.id),
        consentAt: new Date().toISOString(),
        reviewStatus: 'new',
      },
    });

    ctx.status = 201;
    ctx.body = { data: { documentId: entry.documentId } };
  },
}));
