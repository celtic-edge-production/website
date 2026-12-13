import type { Core } from '@strapi/strapi';

/**
 * Langues du site. Doit rester aligné avec `frontend/src/i18n/routing.ts`.
 * La première entrée est la langue par défaut.
 */
export const SITE_LOCALES = [
  { code: 'fr', name: 'French (fr)' },
  { code: 'en', name: 'English (en)' },
] as const;

/**
 * Crée les locales manquantes au démarrage (idempotent).
 * La langue par défaut n'est forcée que lors de sa création, pour ne pas écraser
 * un changement fait ensuite depuis l'admin.
 */
export async function ensureLocales(strapi: Core.Strapi): Promise<void> {
  const locales = strapi.plugin('i18n').service('locales');
  const [defaultLocale] = SITE_LOCALES;

  for (const locale of SITE_LOCALES) {
    const existing = await locales.findByCode(locale.code);
    if (existing) continue;

    await locales.create(locale);
    strapi.log.info(`[i18n] Locale "${locale.code}" créée`);

    if (locale.code === defaultLocale.code) {
      await locales.setDefaultLocale({ code: locale.code });
      strapi.log.info(`[i18n] Locale par défaut : "${locale.code}"`);
    }
  }
}
