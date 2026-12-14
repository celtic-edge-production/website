# Backend Strapi

Strapi 5, TypeScript, base SQLite en développement (`backend/.tmp/data.db`, non versionnée).

## Mise en route (base vierge)

Strapi **arrêté** :

```bash
pnpm --filter backend seed     # contenu de démonstration FR/EN
pnpm --filter backend tokens   # crée les 2 tokens du frontend (ou met à jour leurs permissions)
```

Copier les lignes affichées (`STRAPI_API_TOKEN=…`, `STRAPI_WRITE_TOKEN=…`) dans `frontend/.env`.

- `seed` importe équipe, jeux (avec bande-annonce et galerie de démo), articles, FAQ, partenaires,
  mentions légales et politique de confidentialité.
  Chaque type n'est importé **que s'il est vide** : on peut le relancer sans doublon après l'ajout
  d'un content-type. `-- --force` **supprime** puis réimporte tout ce contenu (démo uniquement).
  `-- --only=legal,faq` n'importe que ces parties (`team`, `games`, `articles`, `faq`, `partners`,
  `legal`) : en production, `--only=legal` pose les pages légales sans contenu de démo.
  Textes de la FAQ et des pages légales : `backend/data/seed/faq.json` et `legal.json`.
- `tokens` garde la valeur des tokens existants et met seulement à jour leurs permissions (à
  relancer après l'ajout d'un content-type lu par le site). `-- --regenerate` en crée de
  nouvelles valeurs (à recopier dans `frontend/.env`).

## Content-types

Les libellés de l'admin sont en français ; les noms de champs (API) en anglais.

### Contenu publié (lu par le site)

| Content-type (admin)             | UID                                                | Localisé | Brouillon/publication |
| -------------------------------- | -------------------------------------------------- | -------- | --------------------- |
| **Jeu**                          | `api::game.game`                                   | oui      | oui                   |
| **Article** (blog)               | `api::article.article`                             | oui      | oui                   |
| **Membre de l'équipe**           | `api::team-member.team-member`                     | oui      | oui                   |
| **Question FAQ**                 | `api::faq-item.faq-item`                           | oui      | oui                   |
| **Mentions légales**             | `api::legal-notice.legal-notice` (single type)     | oui      | oui                   |
| **Politique de confidentialité** | `api::privacy-policy.privacy-policy` (single type) | oui      | oui                   |
| **Partenaire**                   | `api::partner.partner`                             | non      | oui                   |
| **Global**                       | `api::global.global`                               | oui      | non                   |

**Jeu**

| Champ                          | Type                                                                      | Langue  |
| ------------------------------ | ------------------------------------------------------------------------- | ------- |
| `title`, `slug`                | texte, UID (requis)                                                       | commun  |
| `announced`                    | booléen — **non annoncé ⇒ « Projet 0X — À venir »**                       | commun  |
| `sortOrder`                    | entier (ordre d'affichage et numéro de projet)                            | commun  |
| `releaseStatus`                | `dev` / `soon` / `released`                                               | commun  |
| `releaseDate`                  | date (vide ⇒ « À confirmer »)                                             | commun  |
| `pitch`, `tagline`             | texte                                                                     | traduit |
| `description`                  | Markdown                                                                  | traduit |
| `tags`                         | composant répétable `game.tag`                                            | traduit |
| `cover`, `gallery`, `pressKit` | médias                                                                    | commun  |
| `trailerUrl`                   | URL YouTube / Vimeo (intégrée)                                            | commun  |
| `campaignUrl`                  | URL de campagne (Gamefound, Kickstarter… reconnue à l'adresse)            | commun  |
| `storeLinks`                   | composant répétable `game.store-link` (URL vide ⇒ « Bientôt disponible ») | commun  |
| `features`                     | composant répétable `game.feature`                                        | traduit |
| `techInfo`                     | composant `game.tech-info`                                                | traduit |
| `articles`                     | relation (articles liés)                                                  | —       |
| `seo`                          | composant `shared.seo` (optionnel)                                        | traduit |

Les plateformes affichées dans l'en-tête de la fiche (PC / Console / Mobile) sont déduites des boutiques.

**Article** : `title`, `slug`, `excerpt`, `content` (**Markdown**), `category`
(`devlog` / `studio` / `announcement` / `event`), `date`, `cover`, `game` (relation : l'article
apparaît dans « Actualités du projet » de ce jeu), `seo`, `announceToSubscribers` (coché par
défaut : à la publication, l'article est envoyé aux abonnés « Actualités », voir
[emails.md](./emails.md#annonce-automatique-des-nouveaux-articles)).
Le temps de lecture est calculé automatiquement. Un **devlog** lié à un jeu affiche en fin d'article
l'encart « Découvrez le jeu » (lien vers la fiche du jeu, et vers sa campagne de financement si
renseignée) et alimente le filtre « Projet » du blog.

**Membre de l'équipe** : `firstName`, `lastName`, `photo` (optionnelle — initiales sinon),
`role`, `quote` (description / citation), `links` (composant répétable `shared.social-link` :
portfolio, LinkedIn, Instagram, Facebook, X, Bluesky, TikTok, Reddit, GitHub — optionnels), `sortOrder`.

**Question FAQ** (page « Soumettre un projet ») : `question`, `answer` (**Markdown**), `category`
(`before` = « Avant de soumettre », `process` = « Le processus », `rights` = « Droits et contrat »),
`sortOrder`. Une catégorie sans question n'apparaît pas dans les filtres ; sans aucune question
publiée, la section FAQ est masquée.

**Partenaire** (bandeau de l'accueil) : `name`, `url` (optionnelle — le nom devient un lien vers le
site du partenaire), `sortOrder`. Non traduit.

**Mentions légales** / **Politique de confidentialité** (même schéma) : `title` et `description`
(bandeau de la page et balises meta), `lastUpdated` (« Mis à jour », commun aux langues),
`sections` (composant répétable `legal.section` : `title` + `content` en **Markdown** — chaque
section devient une entrée du sommaire), `seo` (optionnel). **Obligatoires** : tant qu'une langue
n'est pas publiée, le build du site échoue (on ne publie pas un site sans mentions légales).

### Données reçues (privées)

| Content-type (admin) | UID                                          | Contenu                                                                                                                                                  |
| -------------------- | -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Projet soumis**    | `api::project-submission.project-submission` | coordonnées, type, description, lien, `attachments` (≤ 3 fichiers, 10 Mo), `reviewStatus` (`new` → `reviewing` → `accepted`/`declined`), `internalNotes` |

Chaque projet soumis déclenche aussi un e-mail au studio (avec un lien vers sa fiche dans l'admin) et
une confirmation au porteur du projet. Les abonnés à la newsletter ne sont pas dans Strapi : ils sont
gérés dans Mailjet (liste « Actualités », double opt-in) — voir [emails.md](./emails.md).

## Exposition de l'API

Aucune permission n'est ouverte au rôle _Public_. Le site utilise deux tokens à permissions minimales
(créés par `pnpm --filter backend tokens`) :

| Token            | Variable frontend    | Permissions                                                                                      |
| ---------------- | -------------------- | ------------------------------------------------------------------------------------------------ |
| `frontend-read`  | `STRAPI_API_TOKEN`   | `find` / `findOne` sur jeu, article, membre ; `find` sur FAQ, partenaires, pages légales, global |
| `frontend-write` | `STRAPI_WRITE_TOKEN` | `submit` (projet soumis) uniquement                                                              |

Défense en profondeur :

- **Routes restreintes** : jeux, articles, équipe, FAQ, partenaires, pages légales et global n'ont que des routes de lecture ; les
  projets soumis n'ont **aucune** route de lecture, seulement `POST …/submit`
  (contrôleurs personnalisés qui n'acceptent que les champs du formulaire — impossible de fixer
  `reviewStatus` ou des notes internes).
- **Champs privés** : toutes les données personnelles sont `private` (jamais renvoyées par l'API).
- **Jeux non annoncés** : le contrôleur masque tout (titre, slug, contenu) sauf `announced` et
  `sortOrder`, même pour un appelant authentifié ; `findOne` répond 404.

⚠️ **Pièces jointes des projets** : avec le provider local, les fichiers sont dans `public/uploads`
et donc téléchargeables par quiconque connaît leur URL (nom + hash aléatoire). Avant la mise en
production, prévoir un stockage privé (ex. bucket S3 privé + URLs signées).

## Modifier un content-type

Les content-types sont des fichiers versionnés (`src/api/**/schema.json`, `src/components/**`).
On peut les créer depuis le Content-Type Builder de l'admin **en développement** : Strapi
écrit alors ces fichiers, qu'il faut committer. En production le builder est désactivé.

Pour chaque champ d'un content-type localisé : `"pluginOptions": { "i18n": { "localized": true } }`
(traduit) ou `false` (commun à toutes les langues : slug, médias, liens boutiques…).

Puis côté frontend :

1. `pnpm --filter backend types:generate` → met à jour `backend/types/generated/` (fait aussi
   automatiquement par `pnpm dev`, `seed` et `tokens`) ; si le site doit lire ce contenu, ajouter
   sa permission dans `scripts/create-api-tokens.js` puis relancer `pnpm --filter backend tokens`
2. Reporter le type dans `frontend/src/lib/strapi/content-types.ts`
3. Adapter la requête (`frontend/src/lib/strapi/queries/`) et la conversion (`frontend/src/content/models.ts`)

## Langues

`src/bootstrap/locales.ts` crée au démarrage les langues manquantes (`fr` par défaut, `en`).
La langue par défaut n'est imposée qu'à sa création ; un changement fait ensuite dans l'admin est conservé.

Saisie d'un contenu traduit : créer la version `fr`, puis basculer la langue (en haut à droite) et
remplir la version `en`. Les champs « communs » (slug, médias, boutiques…) sont partagés.

## Webhook de revalidation (optionnel)

Permet de mettre à jour le site après une modification de contenu, sans rebuild complet.

1. Frontend : définir `REVALIDATE_SECRET` (valeur aléatoire)
2. Strapi → **Settings → Webhooks → Create new webhook**
   - URL : `https://<site>/api/revalidate` (adresse publique : en production, Strapi refuse les
     adresses internes comme `http://frontend:3000`, voir [docker.md](./docker.md#webhooks-strapi))
   - Header : `x-revalidate-secret` = la même valeur
   - Events : Entry _create / update / delete / publish / unpublish_, Media _create / update / delete_
3. Après un événement, la visite suivante d'une page reçoit encore l'ancienne version pendant
   que Next régénère la page ; les suivantes reçoivent la nouvelle.

## Webhook d'annonce des articles

Second webhook (événement **Entry → Publish** uniquement) vers
`https://<site>/api/newsletter/article-published`, header `x-webhook-secret` =
`NEWSLETTER_WEBHOOK_SECRET`. Détails et garde-fous : [emails.md](./emails.md#annonce-automatique-des-nouveaux-articles).

## Base de données en production

SQLite convient au développement. En production, utiliser PostgreSQL :

```bash
DATABASE_CLIENT=postgres
DATABASE_URL=postgres://user:password@host:5432/strapi
```

Les médias (`public/uploads`) doivent être sur un volume persistant ou un provider d'upload (S3…).
