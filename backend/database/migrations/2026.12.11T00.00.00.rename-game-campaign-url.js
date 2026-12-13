'use strict';

/**
 * Le champ `gamefoundUrl` des jeux devient `campaignUrl` (Gamefound, Kickstarter…). Renommer la
 * colonne avant la synchronisation du schéma conserve les liens déjà saisis.
 */
async function up(knex) {
  if (
    (await knex.schema.hasColumn('games', 'gamefound_url')) &&
    !(await knex.schema.hasColumn('games', 'campaign_url'))
  ) {
    await knex.schema.alterTable('games', (table) => {
      table.renameColumn('gamefound_url', 'campaign_url');
    });
  }
}

module.exports = { up };
