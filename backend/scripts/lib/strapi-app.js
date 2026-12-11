'use strict';

/**
 * Charge une instance Strapi « headless » (sans serveur HTTP) pour les scripts de maintenance.
 * À lancer Strapi arrêté (la base SQLite n'aime pas deux processus en écriture).
 */
const path = require('node:path');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

// Dépendance de @strapi/strapi (pas une dépendance directe du projet)
const tsUtils = require(
  require.resolve('@strapi/typescript-utils', {
    paths: [path.dirname(require.resolve('@strapi/strapi/package.json'))],
  })
);

async function withStrapi(task) {
  // Compilation sans vérification de types : un content-type ajouté à la main n'est pas encore
  // dans `types/generated`, ce qui ferait échouer tsc. Les types sont régénérés juste après.
  const appContext = await compileStrapi({ ignoreDiagnostics: true });
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';
  try {
    await tsUtils.generators.generate({
      strapi: app,
      pwd: appContext.appDir,
      logger: { silent: true },
      artifacts: { contentTypes: true, components: true },
    });
    await task(app);
  } finally {
    await app.destroy();
  }
}

module.exports = { withStrapi };
