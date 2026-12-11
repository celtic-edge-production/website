import { factories } from '@strapi/strapi';

// Lecture seule : le site ne fait que lire ce contenu (aucune écriture via l'API)
export default factories.createCoreRouter('api::legal-notice.legal-notice', {
  only: ['find'],
});
