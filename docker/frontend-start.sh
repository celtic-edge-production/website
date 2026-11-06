#!/bin/sh
# Démarrage du site en production : build (contenu lu dans Strapi) puis serveur standalone.
set -e

if [ -z "$STRAPI_API_TOKEN" ]; then
  cat >&2 <<'EOF'
[frontend] STRAPI_API_TOKEN est vide : le site ne peut pas lire le contenu de Strapi.
           Créez les tokens (documentation/docker.md, « Premier déploiement »), renseignez
           STRAPI_API_TOKEN et STRAPI_WRITE_TOKEN dans .env.production, puis :
           docker compose -f compose.prod.yaml --env-file .env.production up -d
EOF
  # Pause avant l'arrêt : évite une boucle de redémarrages rapide
  sleep 60
  exit 1
fi

echo "[frontend] Build du site (contenu lu dans Strapi)…"
pnpm build

echo "[frontend] Démarrage du serveur"
exec node .next/standalone/frontend/server.js
