'use strict';

/**
 * Crée (ou régénère) les deux tokens API utilisés par le frontend, avec les permissions minimales :
 *
 * - frontend-read  : lecture du contenu publié (build SSG + rendus à la demande)
 * - frontend-write : dépôt de projet (Server Action)
 *
 * Usage : pnpm --filter backend tokens                    (Strapi arrêté)
 *         pnpm --filter backend tokens -- --regenerate   (nouvelles valeurs pour tous les tokens)
 *
 * Un token déjà existant garde sa valeur : seules ses permissions sont mises à jour (à relancer
 * après l'ajout d'un content-type). Seuls les tokens créés ou régénérés sont affichés.
 * ⚠️ `--regenerate` invalide les anciennes valeurs : mettre à jour frontend/.env ensuite.
 */
const { withStrapi } = require('./lib/strapi-app');

const REGENERATE = process.argv.includes('--regenerate');

const TOKENS = [
  {
    name: 'frontend-read',
    env: 'STRAPI_API_TOKEN',
    description: 'Lecture du contenu publié par le site (build + rendus à la demande)',
    permissions: [
      'api::game.game.find',
      'api::game.game.findOne',
      'api::article.article.find',
      'api::article.article.findOne',
      'api::team-member.team-member.find',
      'api::team-member.team-member.findOne',
      'api::global.global.find',
      'api::faq-item.faq-item.find',
      'api::legal-notice.legal-notice.find',
      'api::privacy-policy.privacy-policy.find',
      'api::partner.partner.find',
    ],
  },
  {
    name: 'frontend-write',
    env: 'STRAPI_WRITE_TOKEN',
    description: 'Formulaire du site : dépôt de projet',
    permissions: ['api::project-submission.project-submission.submit'],
  },
];

withStrapi(async (strapi) => {
  const service = strapi.service('admin::api-token-content-api');
  const lines = [];

  for (const def of TOKENS) {
    const existing = await service.getByName(def.name);
    if (!existing) {
      const token = await service.create({
        name: def.name,
        description: def.description,
        type: 'custom',
        lifespan: null,
        permissions: def.permissions,
      });
      lines.push(`${def.env}=${token.accessKey}`);
      console.log(`✔ ${def.name} : créé`);
      continue;
    }

    await service.update(existing.id, {
      description: def.description,
      type: 'custom',
      permissions: def.permissions,
    });
    if (REGENERATE) {
      const token = await service.regenerate(existing.id);
      lines.push(`${def.env}=${token.accessKey}`);
      console.log(`✔ ${def.name} : permissions mises à jour, valeur régénérée`);
    } else {
      console.log(`✔ ${def.name} : permissions mises à jour (valeur inchangée)`);
    }
  }

  if (lines.length > 0) {
    console.log(
      '\nÀ copier dans frontend/.env.local (ou dans .env.production en production Docker) :\n'
    );
    console.log(lines.join('\n'));
  } else {
    console.log('\nAucun changement à faire dans frontend/.env.local / .env.production.');
  }
  console.log('');
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
