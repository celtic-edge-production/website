import { factories } from '@strapi/strapi';

/** Seuls champs exposés pour un jeu non annoncé : de quoi afficher « Projet 0X — À venir ». */
const UNANNOUNCED_FIELDS = ['id', 'documentId', 'announced', 'sortOrder', 'locale'] as const;

type GameEntry = Record<string, unknown> & { announced?: boolean };

function maskUnannounced(entry: GameEntry): GameEntry {
  if (entry.announced) return entry;
  return Object.fromEntries(UNANNOUNCED_FIELDS.map((key) => [key, entry[key]]));
}

/**
 * Les jeux non annoncés restent confidentiels même pour un appelant authentifié :
 * l'API ne renvoie ni leur titre, ni leur slug, ni aucun contenu.
 */
export default factories.createCoreController('api::game.game', () => ({
  async find(ctx) {
    const result = await super.find(ctx);
    const data = (result?.data ?? []) as GameEntry[];
    return { ...result, data: data.map(maskUnannounced) };
  },

  async findOne(ctx) {
    const result = await super.findOne(ctx);
    const entry = result?.data as GameEntry | undefined;
    if (entry && !entry.announced) return ctx.notFound();
    return result;
  },
}));
