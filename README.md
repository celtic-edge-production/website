# Celtic Edge — Site internet

Monorepo du site Celtic Edge (anciennement OMGG).

| Dossier                             | Rôle                                  | Stack                                                          |
| ----------------------------------- | ------------------------------------- | -------------------------------------------------------------- |
| [`frontend/`](./frontend)           | Site public, pré-rendu au build (SSG) | Next.js 16 · React 19 · Tailwind CSS 4 · shadcn/ui · next-intl |
| [`backend/`](./backend)             | CMS headless, source du contenu       | Strapi 5 · i18n                                                |
| [`documentation/`](./documentation) | Documentation technique du projet     | Markdown                                                       |

Outillage : **pnpm workspaces** + **Turborepo**, Node.js ≥ 22.

## Démarrage rapide

### Avec Docker (recommandé)

```bash
docker compose up                    # site http://localhost:3000 · admin http://localhost:1337/admin
```

Aucune installation de Node.js ni de pnpm ; contenu de démonstration, compte admin et tokens créés
au premier lancement. Production (VPS, HTTPS) : `compose.prod.yaml`. Détails :
[`documentation/docker.md`](./documentation/docker.md).

### Sans Docker

```bash
corepack enable                      # active la version de pnpm figée dans package.json
pnpm install

cp backend/.env.example backend/.env           # puis générer les secrets (voir doc)
cp frontend/.env.example frontend/.env.local

pnpm --filter backend seed           # contenu de démonstration (Strapi arrêté)
pnpm --filter backend tokens         # tokens du frontend → à copier dans frontend/.env.local

pnpm dev                             # Strapi (http://localhost:1337/admin) + Next (http://localhost:3000)
```

Le détail (création du token API, premier contenu, build de production) est dans
[`documentation/getting-started.md`](./documentation/getting-started.md).

## Scripts principaux

| Commande            | Effet                                                         |
| ------------------- | ------------------------------------------------------------- |
| `pnpm dev`          | Lance backend et frontend en parallèle                        |
| `pnpm dev:frontend` | Frontend seul (Strapi doit tourner pour récupérer le contenu) |
| `pnpm dev:backend`  | Strapi seul                                                   |
| `pnpm build`        | Build Strapi (admin) + build Next (SSG, nécessite Strapi)     |
| `pnpm lint`         | ESLint                                                        |
| `pnpm typecheck`    | Vérification TypeScript des deux apps                         |
| `pnpm format`       | Prettier sur tout le dépôt                                    |

## Documentation

Voir [`documentation/README.md`](./documentation/README.md).
