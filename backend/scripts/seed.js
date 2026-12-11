'use strict';

/**
 * Importe le contenu de démonstration de la maquette (FR + EN) : équipe, jeux (dont 2 non
 * annoncés), articles du blog, FAQ, partenaires, mentions légales et politique de confidentialité.
 *
 * Usage : pnpm --filter backend seed            (Strapi arrêté)
 *         pnpm --filter backend seed -- --force  ⚠️ SUPPRIME puis réimporte tout ce contenu
 *         pnpm --filter backend seed -- --only=legal,faq   seulement ces parties (production)
 *
 * Parties : team, games, articles, faq, partners, legal. `--force` ne touche qu'aux parties choisies.
 *
 * Idempotent : chaque type de contenu n'est importé que s'il est encore vide. On peut donc
 * relancer le script après l'ajout d'un content-type sans dupliquer le reste.
 * Textes : `data/seed/*.json` pour la FAQ, les partenaires et les pages légales, ce fichier pour le reste.
 */
const fs = require('node:fs');
const path = require('node:path');
const { withStrapi } = require('./lib/strapi-app');

const SEED_DIR = path.join(__dirname, '..', 'data', 'seed');
const FORCE = process.argv.includes('--force');
const PARTS = ['team', 'games', 'articles', 'faq', 'partners', 'legal'];
const ONLY = process.argv
  .find((arg) => arg.startsWith('--only='))
  ?.slice('--only='.length)
  .split(',')
  .map((part) => part.trim())
  .filter(Boolean);
const unknownParts = ONLY?.filter((part) => !PARTS.includes(part)) ?? [];
if (ONLY?.length === 0 || unknownParts.length > 0) {
  console.error(
    `--only : parties possibles ${PARTS.join(', ')} (reçu : ${unknownParts.join(', ') || 'rien'})`
  );
  process.exit(1);
}
/** Vrai si la partie est demandée (toutes sans `--only`). */
const wanted = (part) => !ONLY || ONLY.includes(part);

// ─── Données ───────────────────────────────────────────────────────────────

const team = [
  {
    firstName: 'Morgan',
    lastName: 'Le Goff',
    sortOrder: 1,
    links: [
      { platform: 'portfolio', url: 'https://example.com/portfolio/morgan' },
      { platform: 'linkedin', url: 'https://www.linkedin.com/' },
      { platform: 'instagram', url: 'https://www.instagram.com/' },
      { platform: 'facebook', url: 'https://www.facebook.com/' },
    ],
    fr: {
      role: 'Fondateur · Développement',
      quote: 'Architecture technique, gameplay et vision globale des productions du studio.',
    },
    en: {
      role: 'Founder · Development',
      quote: "Technical architecture, gameplay and the overall vision of the studio's productions.",
    },
  },
  {
    firstName: 'Camille',
    lastName: 'Renaud',
    sortOrder: 2,
    links: [
      { platform: 'portfolio', url: 'https://example.com/portfolio/camille' },
      { platform: 'instagram', url: 'https://www.instagram.com/' },
    ],
    fr: {
      role: 'Direction artistique',
      quote: 'Univers visuels, concepts et cohérence artistique de chaque projet.',
    },
    en: {
      role: 'Art direction',
      quote: 'Visual worlds, concepts and artistic consistency across every project.',
    },
  },
  {
    firstName: 'Noa',
    lastName: 'Mercier',
    sortOrder: 3,
    links: [{ platform: 'linkedin', url: 'https://www.linkedin.com/' }],
    fr: {
      role: 'Design · Narration',
      quote: 'Systèmes de jeu, construction des récits et expérience des joueurs.',
    },
    en: {
      role: 'Design · Narrative',
      quote: 'Game systems, story building and player experience.',
    },
  },
];

const STORE_URL = 'https://store.steampowered.com/app/4437650/Stinker_Golf/';

const projet01 = {
  shared: {
    title: 'Projet 01',
    slug: 'projet-01',
    announced: true,
    sortOrder: 1,
    releaseStatus: 'dev',
    releaseDate: null,
    trailerUrl: 'https://www.youtube.com/watch?v=blhu4kErxAg',
    gamefoundUrl: 'https://gamefound.com/fr/projects/ctrlzebre/vermines---deck-building-game',
    storeLinks: [
      'steam',
      'epic-games',
      'xbox',
      'playstation',
      'nintendo-eshop',
      'google-play',
      'app-store',
    ].map((platform) => ({ platform, url: STORE_URL })),
  },
  fr: {
    pitch:
      'Un titre en cours de création. Une expérience façonnée dans le détail, conçue pour marquer les esprits.',
    tagline: 'Façonné dans le détail, conçu pour durer.',
    description: [
      "Projet 01 est le premier titre de Celtic Edge, actuellement en développement. Conçu autour d'une expérience narrative profonde et d'une direction artistique travaillée, ce jeu entend marquer par la précision de son exécution plutôt que par la démesure de ses ambitions.",
      "Chaque aspect du gameplay a été pensé pour servir le sentiment d'immersion : les environnements parlent, les mécaniques soutiennent le récit, et la bande-son accompagne sans jamais sursignifier.",
      "Davantage d'informations seront partagées dans notre blog au fil du développement. Rejoignez la newsletter pour ne rien manquer.",
    ].join('\n\n'),
    tags: [{ label: 'Aventure' }, { label: 'Exploration' }],
    features: [
      ['Monde ouvert', 'Un environnement vaste et cohérent à explorer librement.'],
      ['Narration profonde', 'Une histoire façonnée par vos choix et votre curiosité.'],
      ['Direction artistique', 'Un univers visuel distinctif, travaillé à la main.'],
      ['Gameplay évolutif', "Des mécaniques qui s'approfondissent au fil du jeu."],
      ['Bande-son originale', 'Une composition exclusive créée pour chaque moment.'],
      ['Accessibilité', 'Options complètes pour une expérience inclusive.'],
    ].map(([title, description]) => ({ title, description })),
    techInfo: {
      platforms: 'PC (Windows / macOS)',
      languages: 'Français, Anglais (prévu)',
      developer: 'Celtic Edge',
      publisher: 'Celtic Edge',
    },
  },
  en: {
    pitch:
      'A title in the making. An experience shaped down to the smallest detail, built to leave a mark.',
    tagline: 'Shaped in detail, built to last.',
    description: [
      "Projet 01 is Celtic Edge's first title, currently in development. Built around a deep narrative experience and a carefully crafted art direction, it aims to stand out through the precision of its execution rather than the scale of its ambitions.",
      'Every aspect of the gameplay is designed to serve immersion: environments tell stories, mechanics support the narrative, and the soundtrack accompanies without ever overstating.',
      "More details will be shared on our blog as development progresses. Join the newsletter so you don't miss anything.",
    ].join('\n\n'),
    tags: [{ label: 'Adventure' }, { label: 'Exploration' }],
    features: [
      ['Open world', 'A vast, coherent environment to explore freely.'],
      ['Deep storytelling', 'A story shaped by your choices and your curiosity.'],
      ['Art direction', 'A distinctive, hand-crafted visual world.'],
      ['Evolving gameplay', 'Mechanics that deepen as the game unfolds.'],
      ['Original soundtrack', 'An exclusive score composed for every moment.'],
      ['Accessibility', 'Comprehensive options for an inclusive experience.'],
    ].map(([title, description]) => ({ title, description })),
    techInfo: {
      platforms: 'PC (Windows / macOS)',
      languages: 'French, English (planned)',
      developer: 'Celtic Edge',
      publisher: 'Celtic Edge',
    },
  },
};

/** Jeux en préparation : visibles sur le site uniquement comme « Projet 0X — À venir ». */
const unannounced = [
  { title: 'Projet 02 (nom de code)', slug: 'projet-02', sortOrder: 2 },
  { title: 'Projet 03 (nom de code)', slug: 'projet-03', sortOrder: 3 },
];

const demoBody = {
  fr: (
    lead
  ) => `${lead} Il y a quelque chose d'étrange dans le fait de commencer — non pas parce que le début est difficile, mais parce qu'il oblige à fixer par écrit ce qui était jusqu'alors une simple intuition. Voilà ce que nous voulions faire. Voilà comment nous pensons y arriver. Voilà qui nous sommes.

## Poser les fondements

Avant d'écrire une seule ligne de code ou de tracer le moindre concept art, nous avons passé plusieurs semaines à définir ce que Celtic Edge **ne voulait pas** être. Ce processus en négatif — éliminer les mauvaises réponses pour trouver les bonnes — nous a permis de cerner quelque chose d'essentiel : notre studio existe pour faire des jeux qui ont quelque chose à dire.

Pas dans le sens rhétorique du terme. Un jeu peut « avoir quelque chose à dire » simplement en proposant une expérience de marche dans une forêt, si cette forêt est construite avec intention. La question n'est pas de savoir si votre jeu transmet un message, mais s'il a été pensé ou juste assemblé.

> La complexité peut émerger de règles simples, tracées avec patience. L'art celtique nous l'enseigne depuis des siècles.

## Le premier projet

Sans entrer dans des détails que nous réservons pour une annonce formelle, nous pouvons dire que notre premier projet est ambitieux dans sa portée mais modeste dans ses prétentions. Nous ne cherchons pas à révolutionner un genre. Nous cherchons à créer quelque chose qui résiste au temps.

## La suite

Nous publierons des devlogs réguliers au fil du développement :

- certains parleront de code, d'autres d'art ou de design ;
- certains seront courts, d'autres seront longs ;
- nous écrirons quand nous aurons quelque chose à dire — pas pour remplir un calendrier éditorial.

Abonnez-vous à notre newsletter pour ne pas rater les prochaines publications.`,
  en: (
    lead
  ) => `${lead} There is something strange about beginning — not because the start is hard, but because it forces you to put into writing what was until then only an intuition. This is what we wanted to do. This is how we intend to get there. This is who we are.

## Laying the foundations

Before writing a single line of code or sketching any concept art, we spent several weeks defining what Celtic Edge **did not** want to be. This process in reverse — ruling out the wrong answers to find the right ones — helped us pin down something essential: our studio exists to make games that have something to say.

Not in the rhetorical sense. A game can “have something to say” simply by offering a walk through a forest, if that forest is built with intent. The question is not whether your game conveys a message, but whether it was designed or merely assembled.

> Complexity can emerge from simple rules, drawn with patience. Celtic art has been teaching us this for centuries.

## The first project

Without going into details we are saving for a formal announcement, we can say that our first project is ambitious in scope but modest in its claims. We are not trying to revolutionise a genre. We are trying to create something that stands the test of time.

## What's next

We will publish regular devlogs as development progresses:

- some will be about code, others about art or design;
- some will be short, others long;
- we will write when we have something to say — not to fill an editorial calendar.

Subscribe to our newsletter so you don't miss upcoming posts.`,
};

const articles = [
  {
    slug: 'les-premiers-fondements',
    category: 'devlog',
    date: '2026-09-12',
    game: 'projet-01',
    fr: {
      title: 'Les premiers fondements',
      excerpt:
        'Première mise à jour de développement : comment nous construisons les bases techniques de Projet 01 et ce que cela implique pour la suite.',
    },
    en: {
      title: 'The first foundations',
      excerpt:
        'Our first development update: how we are building the technical foundations of Projet 01 and what it means for what comes next.',
    },
  },
  {
    slug: 'celtic-edge-ouvre-ses-portes',
    category: 'studio',
    date: '2026-09-03',
    game: null,
    fr: {
      title: 'Celtic Edge ouvre ses portes',
      excerpt:
        'Nous annonçons officiellement la création de Celtic Edge. Histoire, valeurs et projets à venir.',
    },
    en: {
      title: 'Celtic Edge opens its doors',
      excerpt:
        'We are officially announcing the founding of Celtic Edge. Our story, our values and upcoming projects.',
    },
  },
  {
    slug: 'un-premier-projet-en-vue',
    category: 'announcement',
    date: '2026-09-01',
    game: 'projet-01',
    fr: {
      title: 'Un premier projet en vue',
      excerpt:
        "Quelques indices sur la direction artistique et l'ambiance de notre prochain titre.",
    },
    en: {
      title: 'A first project in sight',
      excerpt: 'A few hints about the art direction and atmosphere of our next title.',
    },
  },
];

// ─── Import ────────────────────────────────────────────────────────────────

async function uploadImage(strapi, fileName, alternativeText) {
  const filepath = path.join(SEED_DIR, fileName);
  const [file] = await strapi
    .plugin('upload')
    .service('upload')
    .upload({
      data: { fileInfo: { name: fileName, alternativeText } },
      files: {
        filepath,
        originalFilename: fileName,
        mimetype: fileName.endsWith('.png') ? 'image/png' : 'image/jpeg',
        size: fs.statSync(filepath).size,
      },
    });
  return file;
}

/** Visuels de démonstration de la galerie de Projet 01 (`data/seed/projet-01-gallery-*.jpg`). */
async function uploadGallery(strapi) {
  const ids = [];
  for (let i = 1; i <= 4; i++) {
    const file = await uploadImage(strapi, `projet-01-gallery-${i}.jpg`, `Projet 01 — visuel ${i}`);
    ids.push(file.id);
  }
  return ids;
}

/** Crée un document en FR puis sa traduction EN, tous deux publiés. */
async function createLocalized(strapi, uid, shared, fr, en) {
  const documents = strapi.documents(uid);
  const created = await documents.create({
    locale: 'fr',
    status: 'published',
    data: { ...shared, ...fr },
  });
  await documents.update({
    documentId: created.documentId,
    locale: 'en',
    status: 'published',
    data: { ...shared, ...en },
  });
  return created;
}

const readSeed = (fileName) => JSON.parse(fs.readFileSync(path.join(SEED_DIR, fileName), 'utf8'));

/**
 * Vrai si le content-type doit être importé : vide, ou `--force` (le contenu existant est
 * alors supprimé, toutes langues confondues, pour éviter les doublons).
 */
async function shouldSeed(strapi, uid, label) {
  const documents = strapi.documents(uid);
  const ids = new Set();
  for (const locale of ['fr', 'en']) {
    for (const doc of await documents.findMany({ locale, fields: ['documentId'] })) {
      ids.add(doc.documentId);
    }
  }
  if (ids.size === 0) return true;
  if (!FORCE) {
    console.log(`– ${label} : déjà présent, ignoré`);
    return false;
  }
  for (const documentId of ids) await documents.delete({ documentId, locale: '*' });
  console.log(`– ${label} : ${ids.size} entrée(s) supprimée(s) (--force)`);
  return true;
}

withStrapi(async (strapi) => {
  let cover;
  const getCover = async () =>
    (cover ??= await uploadImage(strapi, 'projet-01-cover.png', 'Visuel de Projet 01'));

  // Équipe
  if (wanted('team') && (await shouldSeed(strapi, 'api::team-member.team-member', 'Équipe'))) {
    for (const member of team) {
      const { fr, en, ...shared } = member;
      await createLocalized(strapi, 'api::team-member.team-member', shared, fr, en);
    }
    console.log(`✔ ${team.length} membres de l'équipe`);
  }

  // Jeux
  if (wanted('games') && (await shouldSeed(strapi, 'api::game.game', 'Jeux'))) {
    await createLocalized(
      strapi,
      'api::game.game',
      { ...projet01.shared, cover: (await getCover()).id, gallery: await uploadGallery(strapi) },
      projet01.fr,
      projet01.en
    );
    for (const draft of unannounced) {
      const shared = { ...draft, announced: false, releaseStatus: 'dev' };
      await createLocalized(strapi, 'api::game.game', shared, {}, {});
    }
    console.log(`✔ ${1 + unannounced.length} jeux (dont ${unannounced.length} non annoncés)`);
  }

  // Articles (liés aux jeux par leur slug)
  if (wanted('articles') && (await shouldSeed(strapi, 'api::article.article', 'Articles'))) {
    for (const article of articles) {
      const game = article.game
        ? await strapi.documents('api::game.game').findFirst({ filters: { slug: article.game } })
        : null;
      const shared = {
        slug: article.slug,
        category: article.category,
        date: article.date,
        cover: (await getCover()).id,
        game: game?.documentId ?? null,
      };
      await createLocalized(
        strapi,
        'api::article.article',
        shared,
        { ...article.fr, content: demoBody.fr(article.fr.excerpt) },
        { ...article.en, content: demoBody.en(article.en.excerpt) }
      );
    }
    console.log(`✔ ${articles.length} articles`);
  }

  // FAQ
  if (wanted('faq') && (await shouldSeed(strapi, 'api::faq-item.faq-item', 'FAQ'))) {
    const faq = readSeed('faq.json');
    for (const { fr, en, ...shared } of faq) {
      await createLocalized(strapi, 'api::faq-item.faq-item', shared, fr, en);
    }
    console.log(`✔ ${faq.length} questions de FAQ`);
  }

  // Partenaires (non traduits : un seul document par partenaire)
  if (wanted('partners') && (await shouldSeed(strapi, 'api::partner.partner', 'Partenaires'))) {
    const partners = readSeed('partners.json');
    for (const partner of partners) {
      await strapi.documents('api::partner.partner').create({ status: 'published', data: partner });
    }
    console.log(`✔ ${partners.length} partenaires`);
  }

  // Pages légales (single types)
  const legal = readSeed('legal.json');
  for (const [uid, label] of wanted('legal')
    ? [
        ['api::legal-notice.legal-notice', 'Mentions légales'],
        ['api::privacy-policy.privacy-policy', 'Politique de confidentialité'],
      ]
    : []) {
    if (!(await shouldSeed(strapi, uid, label))) continue;
    const { fr, en, ...shared } = legal[uid.split('.')[1]];
    await createLocalized(strapi, uid, shared, fr, en);
    console.log(`✔ ${label}`);
  }
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
