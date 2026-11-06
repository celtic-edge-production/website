# Frontend

Next.js 16 (App Router, Turbopack, React Compiler, Cache Components), Tailwind CSS 4, shadcn/ui, next-intl.
L'intégration reprend la maquette Figma Make « Celtic Edge » (thème sombre unique).

## Organisation du code

```
frontend/src/
├── app/[locale]/              pages (une arborescence par langue, noms de dossiers = routes internes FR)
├── assets/                    images importées statiquement (logos boutiques, Gamefound, visuels de jeu)
├── fonts/                     Caesar Dressing + Lato auto-hébergées (next/font/local, licence OFL)
├── config/                    site.ts (e-mails, réseaux), stores.ts (identité visuelle des boutiques)
├── content/                   couche de contenu éditorial (voir plus bas)
├── components/
│   ├── brand/                 identité : emblème `Blade`, pictogrammes, séparateurs, grain argentique
│   ├── ui/                    primitives (API shadcn) : Button, Tag, champs de formulaire, Chip
│   ├── shared/                briques réutilisées par plusieurs pages : Container, SectionHeading,
│   │                          PageBanner, Panel, Reveal, ArrowLink, GameCard, BlogCard, StatusPage…
│   ├── layout/                header (nav desktop/mobile, sélecteur de langue), footer
│   ├── forms/                 newsletter, hook de formulaire, message de succès
│   └── sections/<page>/       sections propres à une page (home, game, studio, blog, submit, contact, legal)
├── i18n/                      routing (URLs traduites), navigation, config next-intl
└── lib/                       client Strapi, SEO (metadata, hreflang), env, utilitaires
```

Règle de placement d'un composant : utilisé par **une** page → `sections/<page>/` ; par **plusieurs** →
`shared/` ; primitive sans logique métier → `ui/`.

## Charte graphique (tokens)

Définie dans `src/app/globals.css` :

| Token Tailwind        | Valeur                | Usage                         |
| --------------------- | --------------------- | ----------------------------- |
| `ink`                 | `#0D1314`             | fond principal                |
| `surface`             | `#141C1D`             | cartes, bandeaux              |
| `parchment`           | `#EDE6D6`             | texte principal               |
| `mist`                | `#9AA5A0`             | texte secondaire              |
| `teal` / `teal-light` | `#4FA89A` / `#5BBCAE` | accent principal, survol      |
| `copper`              | `#B8703F`             | accent secondaire, bordures   |
| `font-display`        | Caesar Dressing       | titres, libellés en capitales |
| `font-sans`           | Lato                  | texte courant                 |

Ces couleurs sont aussi mappées sur les tokens shadcn (`primary` = teal, `background` = ink…) : un
composant shadcn ajouté avec la CLI prend directement la charte.

Utilitaires propres à la charte :

- `chamfer-{n}` — coins biseautés (haut-gauche / bas-droit) de `n` px, ex. `chamfer-8`
- `eyebrow` — sur-titre Caesar Dressing en capitales espacées
- `rule-copper` — filet horizontal dégradé cuivre
- `animate-fade-up`, `animate-marquee` — animations du hero et du bandeau partenaires

## Rendu sans JavaScript

Exigence du projet : chaque page doit être complète et lisible JavaScript désactivé.

| Élément                                            | Sans JS                                 | Avec JS (amélioration)                                             |
| -------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------ |
| Contenu, liens, sélecteur langue                   | HTML pré-rendu complet                  | —                                                                  |
| Apparition au scroll (`Reveal`)                    | visible immédiatement (CSS `scripting`) | fondu à l'entrée dans l'écran                                      |
| Sous-menus desktop                                 | CSS `:hover` / `:focus-within`          | —                                                                  |
| Menu mobile, FAQ                                   | `<details>` natifs                      | fermeture auto à la navigation                                     |
| Filtres blog (catégorie, jeu) / FAQ, copie de lien | masqués (`@media (scripting: none)`)    | actifs                                                             |
| Galerie                                            | liens vers l'image                      | visionneuse `<dialog>` (précédente / suivante, flèches du clavier) |
| Formulaires newsletter / contact / projet          | soumission HTML → Server Action         | validation immédiate                                               |

Vérification : DevTools → `Ctrl+Shift+P` → _Disable JavaScript_, ou
`curl -s http://localhost:3000/fr | grep "<h1"`.

## Contenu : `src/content/`

Les pages n'appellent **que** les fonctions de `src/content/index.ts`, asynchrones et paramétrées par la langue :

| Fonction                              | Source                                                             |
| ------------------------------------- | ------------------------------------------------------------------ |
| `getGames`, `getGame`, `getGameSlugs` | Strapi — jeux **annoncés** uniquement                              |
| `getUpcomingGames`                    | Strapi — jeux non annoncés, réduits à `{ number }` (« Projet 0X ») |
| `getArticles`, `getArticle`           | Strapi — filtre par jeu (`gameSlug`), exclusion, limite            |
| `getTeamMembers`                      | Strapi                                                             |
| `getFaqItems`                         | Strapi — section masquée si aucune question publiée                |
| `getLegalDocument`                    | Strapi — obligatoire (build en échec si non publié)                |
| `getPartners`                         | Strapi (contenu non traduit)                                       |

- Requêtes brutes : `src/lib/strapi/queries/*.ts` (populate, filtres, tri, pagination complète).
- Conversion vers les modèles d'affichage : `src/content/models.ts` (`toGame`, `toArticle`…) — les
  composants ne connaissent jamais le format brut de l'API.
- Markdown (articles, présentation des jeux, FAQ, pages légales) : `<MarkdownContent>`
  (`react-markdown` + GFM, HTML brut ignoré). Texte brut (recherche FAQ, JSON-LD) : `lib/markdown.ts`.
- Sommaire des pages légales : ancres dérivées des titres de section (« 2. Hébergement » → `#hebergement`).
- Médias absents : `<CoverImage>` affiche un fond de marque.
- Les textes d'interface (boutons, titres de sections, formulaires) sont dans `messages/*.json`.
  Seuls les namespaces listés dans `src/i18n/client-messages.ts` sont envoyés au navigateur.

## Formulaires (Server Actions)

| Formulaire                         | Action                          | Destination                                                   |
| ---------------------------------- | ------------------------------- | ------------------------------------------------------------- |
| Newsletter (accueil, pied de page) | `src/actions/newsletter.ts`     | E-mail de confirmation, puis listes Mailjet (double opt-in)   |
| Contact                            | `src/actions/contact.ts`        | E-mail au studio + accusé de réception                        |
| Soumettre un projet                | `src/actions/submit-project.ts` | Strapi « Projet soumis » (+ fichiers), e-mails studio/porteur |

Détails des e-mails, de Mailjet et des variables : [emails.md](./emails.md).

- `useActionForm` (`components/forms/use-action-form.ts`) : `useActionState` + validation client
  immédiate ; la Server Action revalide tout (zod) et renvoie les erreurs par champ.
- Sans JavaScript, la soumission HTML classique appelle la même action (testé).
- Anti-abus : champ piège invisible (`website`) + 5 envois / 10 min par IP (`lib/rate-limit.ts`,
  en mémoire — à remplacer par Redis si plusieurs instances).
- `STRAPI_WRITE_TOKEN` et les clés Mailjet ne sont utilisés que côté serveur (`lib/strapi/write.ts`, `lib/mail/`).

## Ajouter une page

1. Déclarer l'URL dans `src/i18n/routing.ts` → `pathnames` (ex. `"/presse": { fr: "/presse", en: "/press" }`)
2. Créer `src/app/[locale]/presse/page.tsx` :

```tsx
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageBanner } from "@/components/shared/page-banner";
import type { AppLocale } from "@/i18n/routing";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/presse">): Promise<Metadata> {
  const locale = (await params).locale as AppLocale;
  const t = await getTranslations({ locale, namespace: "PressPage" });
  return buildPageMetadata({
    locale,
    href: "/presse",
    title: t("title"),
    description: t("description"),
  });
}

export default async function PressPage() {
  const t = await getTranslations("PressPage");
  return <PageBanner eyebrow={t("eyebrow")} title={t("title")} description={t("description")} />;
}
```

3. Ajouter les clés `PressPage` dans `messages/fr.json` **et** `messages/en.json`
4. Ajouter la route à `STATIC_ROUTES` dans `src/app/sitemap.ts`

Pages dynamiques (`/jeux/[slug]`) : `generateStaticParams` est obligatoire (`ensureStatic = "navigation"`).

Les pages `[slug]` (jeu, article) exportent `instant = false`. En développement, la validation
« Instant Navigation » signale sinon `params` lu hors `<Suspense>` (_URL data outside of
Suspense_). **Ne pas corriger avec `<Suspense>`** : avec le Partial Prefetching, le contenu
passerait dans un bloc caché remplacé par script dans le HTML pré-rendu, et la page serait
illisible sans JavaScript (vérifié). `instant = false` ne change rien au rendu : la page reste
statique ; seule une navigation vers elle attend son contenu pré-rendu.

## Liens internes

Toujours `Link` de `@/i18n/navigation` avec le **chemin interne** : l'URL est traduite automatiquement.

```tsx
<Link href="/jeux">…</Link>                                            // /fr/jeux · /en/games
<Link href={{ pathname: "/jeux/[slug]", params: { slug } }}>…</Link>   // /en/games/projet-01
<Link href={withHash("/soumettre", "faq")}>…</Link>                    // /fr/soumettre#faq
```

Bouton qui est un lien : `<Button asChild><Link href="/contact">…</Link></Button>`.

## Images

- Visuels de la charte (logos) : `src/assets/`, importés statiquement (dimensions et hash automatiques).
- Contenu : médias Strapi affichés avec `next/image` (`<CoverImage>`, `getStrapiMediaUrl`) ; le
  domaine de Strapi est autorisé dans `next.config.ts`.
- Les filtres de la maquette sont des classes Tailwind (`brightness-60 saturate-50`).

## Composants shadcn/ui

`pnpm --filter frontend dlx shadcn@latest add dialog` ajoute un composant dans `components/ui/`
(style _new-york_, Radix). Il hérite des tokens de la charte ; adapter au besoin (ex. `chamfer-8`).

## SEO — checklist par page

- `generateMetadata` via `buildPageMetadata` (titre, description, canonical, hreflang, Open Graph)
- un seul `<h1>` (porté par `PageBanner` ou le hero) ; hiérarchie h2/h3 respectée
- données structurées JSON-LD si pertinent (`Organization`, `VideoGame`, `BlogPosting`, `FAQPage` déjà en place)
- textes alternatifs des images
- page ajoutée au sitemap

## Pages d'erreur

- URL inconnue (`/fr/xyz`) → `app/global-not-found.tsx` : HTML complet, statut 404.
- Contenu introuvable (`/fr/jeux/slug-inconnu`) → `notFound()` → `app/[locale]/not-found.tsx`.
  Statut 404 + `noindex` corrects, mais Next.js 16.4 envoie ce rendu côté client (coque
  `__next_error__`) : la page s'affiche avec JS uniquement. Comportement du framework, reproduit
  sur une application vierge.
- Erreur serveur → `app/[locale]/error.tsx` (page 500 avec bouton « Réessayer »).
