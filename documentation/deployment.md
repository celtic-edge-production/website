# Déploiement

> **Recommandé : Docker** — `compose.prod.yaml` (HTTPS automatique, PostgreSQL, sauvegardes) :
> voir [docker.md](./docker.md). Cette page décrit le déploiement sans Docker.

## Ordre de build

Strapi doit être **démarré et accessible** pendant le build du frontend (le contenu est lu à ce moment-là).

```bash
pnpm install --frozen-lockfile
pnpm build:backend
pnpm start:backend                # NODE_ENV=production

# Frontend (variables STRAPI_URL, STRAPI_API_TOKEN, NEXT_PUBLIC_SITE_URL définies)
pnpm build:frontend
pnpm start:frontend               # node .next/standalone/frontend/server.js
```

## Frontend

`next build` produit `.next/standalone/` : un serveur Node autonome avec ses dépendances.
Le script `postbuild` y copie `public/` et `.next/static/`. Pour déployer, il suffit de copier
`frontend/.next/standalone/` et de lancer `node frontend/server.js` (variables `PORT`, `HOSTNAME`).

Variables d'exécution (en plus du build) : `STRAPI_URL` et `STRAPI_API_TOKEN` — nécessaires aux rendus
à la demande (pages 404, revalidation) —, `STRAPI_WRITE_TOKEN` (soumission de projet), les variables e-mail (`MAILJET_*`, `MAIL_*`,
`NEWSLETTER_TOKEN_SECRET` — voir [emails.md](./emails.md)), `STRAPI_ADMIN_URL` (URL publique de
Strapi, si `STRAPI_URL` est une adresse interne : liens vers les médias, images de partage) et `REVALIDATE_SECRET`
si webhook. Si Strapi n'est joignable que par une IP privée (réseau Docker interne), définir aussi
`IMAGES_ALLOW_LOCAL_IP=true` **au build** pour que `next/image` accepte de l'optimiser.

Formulaires : les Server Actions acceptent jusqu'à 32 Mo (3 pièces jointes de 10 Mo) ; aligner la
limite de taille du reverse proxy (ex. `client_max_body_size 32m;` pour nginx). Le serveur standalone ne lit
pas `frontend/.env.local` : fournir ces variables via l'environnement (systemd, Docker, PaaS…).

## Backend

- `NODE_ENV=production`, secrets uniques (`APP_KEYS`, `*_SALT`, `*_SECRET`, `ENCRYPTION_KEY`)
- PostgreSQL + stockage persistant des uploads
- `PUBLIC_URL` = URL publique de Strapi
- L'admin Strapi n'a pas besoin d'être exposé publiquement si le site n'y accède qu'au build ;
  il doit l'être pour le webhook et les images si `next/image` les sert depuis Strapi.

## Mise à jour du contenu

- **Sans webhook** : relancer `pnpm build:frontend` puis redémarrer le serveur frontend.
- **Avec webhook** : automatique (voir [strapi.md](./strapi.md#webhook-de-revalidation-optionnel)).
