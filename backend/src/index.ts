import type { Core } from '@strapi/strapi';
import { ensureLocales } from './bootstrap/locales';

export default {
  /**
   * Exécuté avant l'initialisation de l'application (extensions, middlewares custom…).
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * Exécuté au démarrage, une fois l'application initialisée.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureLocales(strapi);
  },
};
