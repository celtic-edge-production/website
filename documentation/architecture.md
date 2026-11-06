# Architecture

## Vue d'ensemble

```
                 build (next build)                        visiteur
┌──────────────┐   REST + token    ┌───────────────────┐   HTML complet   ┌─────────┐
│ Strapi 5     │ ────────────────▶ │ Next.js 16        │ ───────────────▶ │ Browser │
│ backend/     │                   │ frontend/         │  (pages pré-     │ / Robot │
│ contenu i18n │ ◀──── webhook ─── │ pages pré-rendues │   rendues)       └─────────┘
└──────────────┘  (optionnel)      └───────────────────┘
```

- **Le contenu est récupéré au build** : chaque page est générée en HTML statique pour chaque
  langue. Le HTML servi contient tout le contenu → indexable et lisible **sans JavaScript**.
- Le serveur Next (`output: "standalone"`) ne fait que servir ces pages pré-rendues, gérer la
  redirection de langue (`/` → `/fr`) et l'optimisation d'images.
- Mise à jour du contenu : nouveau build, **ou** webhook Strapi → `/api/revalidate` qui
  régénère les pages en arrière-plan sans rebuild complet.

### Pourquoi pas un export statique pur (`output: "export"`) ?

Les deux produisent le même HTML (SEO identique). Le mode serveur apporte en plus :

| Besoin                                | `export` statique          | `standalone` (retenu)         |
| ------------------------------------- | -------------------------- | ----------------------------- |
| Redirection `/` → langue              | meta-refresh / JS          | vraie redirection HTTP 307    |
| Détection de langue (Accept-Language) | non                        | oui                           |
| Optimisation d'images (`next/image`)  | non                        | oui (WebP/AVIF, tailles)      |
| Mise à jour du contenu sans rebuild   | non                        | oui (webhook)                 |
| Hébergement                           | n'importe quel serveur web | Node.js (ou conteneur Docker) |

## Garantie « 100 % statique »

Le layout racine `frontend/src/app/[locale]/layout.tsx` déclare :

```ts
export const ensureStatic = "navigation";
```

Avec Cache Components activé, **le build échoue** si une page devient dynamique
(`cookies()`, `headers()`, `fetch` non mis en cache…). Toute donnée Strapi passe par
`strapiFetch()` qui est mis en cache (`"use cache"` + `cacheLife("max")`).

## Monorepo

- **pnpm workspaces** (`pnpm-workspace.yaml`) : `frontend` et `backend` sont deux packages indépendants.
- **Turborepo** (`turbo.json`) : orchestre `dev`, `build`, `lint`, `typecheck`, `format`.
  Le build du frontend n'est **jamais mis en cache** par Turbo (il dépend du contenu Strapi, invisible pour Turbo).
- `documentation/` : Markdown, hors workspace.

## Arborescence

```
.
├── backend/                     Strapi 5
│   ├── config/                  serveur, base de données, plugins, middlewares
│   ├── data/seed/               contenu de démonstration (FAQ, pages légales en JSON, images)
│   ├── scripts/                 seed.js (démo FR/EN), create-api-tokens.js (tokens du frontend)
│   ├── src/
│   │   ├── api/<nom>/           content-types (schema.json) + controllers/routes/services
│   │   ├── components/<cat>/    composants réutilisables (ex. shared/seo.json)
│   │   ├── bootstrap/           logique exécutée au démarrage (création des langues)
│   │   └── index.ts
│   └── types/generated/         types TS générés par Strapi (versionnés)
├── docker/                      Dockerfiles (dev, frontend, backend), scripts, Caddyfile — voir docker.md
├── frontend/                    Next.js 16
│   ├── messages/                textes d'interface (fr.json, en.json)
│   ├── scripts/                 scripts de build (copie des assets standalone)
│   └── src/
│       ├── app/
│       │   ├── [locale]/        toutes les pages (dossiers = routes internes FR)
│       │   ├── api/revalidate/  webhook Strapi
│       │   ├── global-not-found.tsx · robots.ts · sitemap.ts
│       │   └── globals.css      Tailwind 4 + charte (tokens, utilitaires chamfer/eyebrow)
│       ├── actions/             Server Actions (newsletter, contact, soumission de projet)
│       ├── assets/              logos et visuels importés statiquement
│       ├── fonts/               Caesar Dressing + Lato auto-hébergées
│       ├── config/              infos studio, identité des boutiques
│       ├── content/             accès au contenu : Strapi (tout le contenu éditorial) + partenaires locaux
│       ├── components/
│       │   ├── brand/           emblème, pictogrammes, ornements
│       │   ├── ui/              primitives (API shadcn)
│       │   ├── shared/          briques réutilisables (cartes, titres, bannières…)
│       │   ├── layout/          header, footer, sélecteur de langue
│       │   ├── forms/           newsletter, validation
│       │   └── sections/<page>/ sections propres à chaque page
│       ├── i18n/                routing (URLs traduites), navigation, config next-intl
│       ├── lib/                 client Strapi, e-mails (mail/), newsletter, SEO, env, utilitaires
│       └── proxy.ts             redirection / réécriture des URLs de langue
└── documentation/
```
