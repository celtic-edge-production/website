# Docker

Deux environnements, à la racine du dépôt :

| Fichier             | Usage                                                     | Commande                                                                       |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `compose.yaml`      | **Développement** : tester le site, modifier le code      | `docker compose up`                                                            |
| `compose.prod.yaml` | **Production** sur un VPS : HTTPS, PostgreSQL, sauvegarde | `docker compose -f compose.prod.yaml --env-file .env.production up -d --build` |

Fichiers associés : `docker/` (Dockerfiles, scripts), `.dockerignore`,
`docker/production.env.example` (modèle de `.env.production`).

## Développement

Prérequis : [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows, macOS) ou
Docker Engine + Compose v2 (Linux). Ni Node.js ni pnpm ne sont nécessaires sur le poste.

```bash
git clone <dépôt> && cd website
docker compose up
```

Le premier lancement prend quelques minutes (image, dépendances, contenu de démonstration). Ensuite :

| Adresse                     | Contenu                                                         |
| --------------------------- | --------------------------------------------------------------- |
| http://localhost:3000       | Site (redirige vers `/fr`)                                      |
| http://localhost:1337/admin | Admin Strapi — `admin@celticedge.local` / `CelticEdge-dev-2026` |

Au premier démarrage, automatiquement : import du contenu de démonstration (`seed`), création du
compte admin et des tokens d'API du site. Rien à copier à la main.

**Modifier le code** : le dépôt est monté dans les conteneurs. Une modification dans `frontend/`
s'affiche en 1 à 2 s (rechargement à chaud) ; une modification dans `backend/src` redémarre Strapi.

### Commandes utiles

| Besoin                                       | Commande                                                       |
| -------------------------------------------- | -------------------------------------------------------------- |
| Lancer en arrière-plan / suivre les logs     | `docker compose up -d` puis `docker compose logs -f frontend`  |
| Arrêter                                      | `docker compose down`                                          |
| Repartir de zéro (base, médias, dépendances) | `docker compose down -v` puis `docker compose up`              |
| Ajouter une dépendance                       | `docker compose exec frontend pnpm add <paquet>` (ou `strapi`) |
| Ouvrir un terminal dans un conteneur         | `docker compose exec frontend bash`                            |
| Après un `git pull`                          | `docker compose up` (réinstalle les dépendances si besoin)     |

Les dépendances sont réinstallées à chaque `docker compose up` (service `install`, quelques
secondes si rien n'a changé) : un `pnpm-lock.yaml` mis à jour est pris en compte sans rien faire.

### Variables optionnelles

Créer un fichier `.env` à la racine (lu automatiquement par `docker compose`, ignoré par Git) :

| Variable                                                                                       | Effet                                                                                      |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `MAILJET_API_KEY`, `MAILJET_SECRET_KEY`, `MAIL_FROM_EMAIL`, `MAIL_STUDIO_TO`, `MAILJET_LIST_*` | Envoi réel des e-mails. Sans clés : e-mails affichés dans `docker compose logs frontend`   |
| `STRAPI_ADMIN_EMAIL`, `STRAPI_ADMIN_PASSWORD`                                                  | Identifiants du compte admin (avant le premier lancement)                                  |
| `NEXT_WATCH_POLL_MS`                                                                           | Rechargement à chaud : intervalle de scrutation (défaut `1000`, `0` = surveillance native) |

### Bon à savoir

- **Windows / macOS** : Docker Desktop ne transmet pas toujours les modifications de fichiers aux
  conteneurs ; le site les scrute donc chaque seconde (`NEXT_WATCH_POLL_MS`). Sous Windows, cloner le
  dépôt dans WSL 2 (`\\wsl$\…`) plutôt que sur `C:\` rend tout nettement plus rapide.
  Au démarrage de Next, des messages `watch error … No such file or directory` peuvent apparaître :
  sans conséquence.
- **Linux** : `NEXT_WATCH_POLL_MS=0` dans `.env` (surveillance native, moins de CPU). Les conteneurs
  adoptent l'UID du propriétaire du dépôt : les fichiers créés restent les vôtres.
- Les données Docker (base SQLite, médias) sont dans des volumes, **séparées** de celles d'un
  lancement sans Docker (`pnpm dev`). Les deux utilisent les ports 3000 et 1337 : ne pas les lancer
  en même temps.
- Les secrets Strapi de `compose.yaml` sont publics : réservés au développement local.

## Production (VPS)

```
Internet ─▶ Nginx Proxy Manager :80/:443 ─┬─▶ celtic-edge-frontend:3000  SITE_DOMAIN   (site Next.js)
            (HTTPS, réseau `proxy`)       └─▶ celtic-edge-strapi:1337    ADMIN_DOMAIN  (admin, médias, webhooks)
                                                   └─▶ postgres:5432                   (réseau interne uniquement)
```

Le projet ne publie **aucun port**. Le reverse proxy déjà installé sur le serveur,
[Nginx Proxy Manager](https://nginxproxymanager.com/) (NPM), gère les certificats HTTPS et joint le site
et Strapi par le réseau Docker externe `proxy` (variable `PROXY_NETWORK`). Le serveur peut ainsi
héberger d'autres projets derrière le même NPM.

| Service    | Image                        | Données persistantes (volume) |
| ---------- | ---------------------------- | ----------------------------- |
| `frontend` | `docker/frontend.Dockerfile` | —                             |
| `strapi`   | `docker/backend.Dockerfile`  | `strapi_uploads` (médias)     |
| `postgres` | `postgres:17-alpine`         | `postgres_data` (contenu)     |

Le site est **construit au démarrage de son conteneur** (1 à 3 min) : son contenu est lu dans
Strapi pendant `next build`, et Strapi n'est joignable que sur le réseau interne, pas pendant
`docker build`. Ensuite le contenu se met à jour sans rebuild, via le webhook de revalidation.

### Prérequis

- Un VPS Linux avec Docker Engine + Compose v2, **4 Go de RAM** conseillés (build de Next.js).
- Nginx Proxy Manager en service, branché sur le réseau Docker `proxy` (ports 80 et 443 ouverts).
  Sans NPM : `docker network create proxy`, puis installer NPM sur ce réseau, ou un autre reverse
  proxy qui joint les deux noms ci-dessus.
- Enregistrements DNS `A` (et `AAAA`) de `SITE_DOMAIN`, `www.SITE_DOMAIN` et `ADMIN_DOMAIN` vers
  le serveur.

### Premier déploiement

```bash
git clone <dépôt> && cd website
alias dcp='docker compose -f compose.prod.yaml --env-file .env.production'

# 1. Variables : secrets générés automatiquement, puis renseigner domaines et Mailjet
sh docker/init-env.sh
nano .env.production

# 2. Démarrage (Strapi, PostgreSQL). Le site attend ses tokens : c'est normal.
#    Puis, dans NPM, créer le proxy host de ADMIN_DOMAIN (section suivante).
dcp up -d --build

# 3. Créer le compte administrateur : https://<ADMIN_DOMAIN>/admin
#    puis créer et PUBLIER au moins les mentions légales et la politique de confidentialité
#    (obligatoires pour construire le site). Contenu de démonstration à la place : dcp run --rm strapi node scripts/seed.js

# 4. Tokens d'API du site → à copier dans .env.production (STRAPI_API_TOKEN, STRAPI_WRITE_TOKEN)
dcp run --rm strapi node scripts/create-api-tokens.js
nano .env.production

# 5. Le site se construit et démarre ; puis, dans NPM, créer le proxy host de SITE_DOMAIN
dcp up -d
dcp logs -f frontend        # « Démarrage du serveur » : en ligne sur https://<SITE_DOMAIN>
```

### Nginx Proxy Manager

Dans l'interface de NPM → **Hosts** :

| Type             | Domaine           | Destination (onglet Details)             | Custom Nginx Configuration (onglet Advanced) |
| ---------------- | ----------------- | ---------------------------------------- | -------------------------------------------- |
| Proxy Host       | `ADMIN_DOMAIN`    | `http` · `celtic-edge-strapi` · `1337`   | `client_max_body_size 200m;` (médias)        |
| Proxy Host       | `SITE_DOMAIN`     | `http` · `celtic-edge-frontend` · `3000` | `client_max_body_size 32m;` (pièces jointes) |
| Redirection Host | `www.SITE_DOMAIN` | `SITE_DOMAIN`, code 301, chemin conservé | —                                            |

Pour chaque entrée : cocher **Block Common Exploits**, puis dans l'onglet **SSL** demander un
certificat Let's Encrypt et cocher **Force SSL** et **HTTP/2 Support**. Le site se construit en
1 à 3 min au démarrage : NPM répond `502` pendant ce temps, c'est normal.

Avant l'ouverture au public, une **Access List** (identifiant et mot de passe) sur le proxy host
de `SITE_DOMAIN` évite que le site soit indexé trop tôt.

**Ancien domaine** : les anciennes URL du site OMGG sont redirigées dans `frontend/next.config.ts`
(`redirects`). Il suffit d'ajouter dans NPM un Redirection Host de l'ancien domaine vers
`SITE_DOMAIN` (code 301, chemin conservé).

### Webhooks Strapi

Dans l'admin Strapi → **Settings → Webhooks**, avec les adresses **internes** (réseau Docker) et
les secrets de `.env.production` :

| Nom          | URL                                                     | Header                                           | Événements                                                      |
| ------------ | ------------------------------------------------------- | ------------------------------------------------ | --------------------------------------------------------------- |
| Revalidation | `http://frontend:3000/api/revalidate`                   | `x-revalidate-secret` = `REVALIDATE_SECRET`      | voir [strapi.md](./strapi.md#webhook-de-revalidation-optionnel) |
| Annonce      | `http://frontend:3000/api/newsletter/article-published` | `x-webhook-secret` = `NEWSLETTER_WEBHOOK_SECRET` | Entry → Publish                                                 |

### Exploitation

| Besoin                    | Commande                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| État / logs               | `dcp ps` · `dcp logs -f strapi`                                                                                   |
| Mettre à jour le code     | `git pull && dcp up -d --build` (site indisponible 1 à 3 min pendant son build)                                   |
| Reconstruire le site seul | `dcp restart frontend`                                                                                            |
| Régénérer les tokens      | `dcp run --rm strapi node scripts/create-api-tokens.js --regenerate` puis `dcp up -d`                             |
| Sauvegarder la base       | `dcp exec -T postgres pg_dump -U strapi strapi \| gzip > strapi-$(date +%F).sql.gz`                               |
| Sauvegarder les médias    | `docker run --rm -v celtic-edge_strapi_uploads:/u -v "$PWD":/b alpine tar czf /b/uploads-$(date +%F).tgz -C /u .` |

Restaurer une sauvegarde de la base (remplace tout le contenu) :

```bash
dcp stop strapi frontend
dcp exec -T postgres dropdb -U strapi strapi
dcp exec -T postgres createdb -U strapi strapi
gunzip -c strapi-AAAA-MM-JJ.sql.gz | dcp exec -T postgres psql -q -U strapi strapi
dcp up -d
```

### Sécurité

- Le projet ne publie aucun port : seul NPM (80/443) est exposé. PostgreSQL reste sur le réseau
  interne du projet ; le site et Strapi ne sont joignables que par NPM, via le réseau `proxy`.
- Chaque service ne reçoit que ses variables : le site ne connaît ni les secrets de Strapi ni le
  mot de passe PostgreSQL.
- `.env.production` est créé en droits `600` et ignoré par Git. Les images ne contiennent aucun
  secret (`.dockerignore`).
- Strapi fait confiance aux en-têtes `X-Forwarded-*` de NPM (`IS_PROXIED=true`) : nécessaire
  aux cookies sécurisés de l'admin en HTTPS.
- Les conteneurs du site et de Strapi tournent sous l'utilisateur `node`, pas `root`.

### Médias et adresses

Le site lit Strapi sur `http://strapi:1337` (réseau interne) : `next/image` télécharge et optimise
les images lui-même. Ce que le navigateur ou les réseaux sociaux ouvrent directement (liens de la
galerie sans JavaScript, kit presse, images de partage Open Graph, couvertures dans les e-mails)
utilise l'adresse publique `https://<ADMIN_DOMAIN>` (`STRAPI_ADMIN_URL`).
