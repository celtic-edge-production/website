# Démarrage

> **Le plus simple : Docker.** `docker compose up`, sans installer Node ni pnpm, contenu de
> démonstration et tokens créés automatiquement : voir [docker.md](./docker.md#développement).
> Cette page décrit l'installation sans Docker.

## Prérequis

- **Node.js 22** (voir `.nvmrc`)
- **pnpm** via Corepack : `corepack enable` (la version est figée dans `package.json` → `packageManager`)

## Installation

```bash
pnpm install
```

> Strapi (React 18) et Next.js (React 19) cohabitent dans le même dépôt : pnpm isole les
> dépendances de chaque app, ne pas activer `node-linker=hoisted`.

## Variables d'environnement

### Backend — `backend/.env`

```bash
cp backend/.env.example backend/.env
```

Remplacer chaque `tobemodified` par une valeur aléatoire unique :

```bash
node -e "console.log(require('crypto').randomBytes(16).toString('base64'))"
```

`APP_KEYS` attend 2 valeurs séparées par une virgule.

### Frontend — `frontend/.env.local`

```bash
cp frontend/.env.example frontend/.env.local
```

| Variable               | Rôle                                                            |
| ---------------------- | --------------------------------------------------------------- |
| `STRAPI_URL`           | URL de Strapi interrogée au build                               |
| `STRAPI_API_TOKEN`     | Token Strapi `frontend-read` (lecture du contenu)               |
| `STRAPI_WRITE_TOKEN`   | Token Strapi `frontend-write` (soumission de projet)            |
| `NEXT_PUBLIC_SITE_URL` | URL publique du site (canonical, hreflang, sitemap, Open Graph) |
| `REVALIDATE_SECRET`    | Optionnel — active le webhook de revalidation                   |

## Premier lancement

1. Démarrer Strapi une première fois (`pnpm dev:backend`), ouvrir http://localhost:1337/admin et
   créer le compte administrateur, puis l'arrêter. Au démarrage, Strapi crée les langues `fr` et `en`.
2. Strapi **arrêté**, importer le contenu de démonstration et créer les tokens :

   ```bash
   pnpm --filter backend seed
   pnpm --filter backend tokens
   ```

   Copier les deux lignes `STRAPI_API_TOKEN=…` et `STRAPI_WRITE_TOKEN=…` affichées dans `frontend/.env`.

3. Optionnel en développement — e-mails (Mailjet) : sans clés, les e-mails sont affichés dans la
   console du serveur Next. Pour envoyer réellement : [emails.md](./emails.md).

4. Lancer tout le projet : `pnpm dev` → http://localhost:3000 (redirige vers `/fr`).

Détails des content-types et des permissions : [strapi.md](./strapi.md).

> Sans token valide, le build du frontend échoue volontairement (`Strapi 403`) : on ne publie
> jamais un site vide. Le single type `Global` peut rester vide (textes par défaut de
> `frontend/messages/*.json`) ; les **mentions légales** et la **politique de confidentialité**
> sont obligatoires : non publiées, le build échoue avec un message explicite.

## Vérifier le rendu sans JavaScript

```bash
pnpm build && pnpm start:frontend
curl -s http://localhost:3000/fr | grep "<h1"
```

Ou dans le navigateur : DevTools → `Ctrl+Shift+P` → _Disable JavaScript_ → recharger.
