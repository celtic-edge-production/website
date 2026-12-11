#!/bin/sh
# Démarrage du site en production : build (contenu lu dans Strapi) puis serveur standalone.
# La page de maintenance occupe le port du site tant que celui-ci n'est pas prêt.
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

node /usr/local/bin/maintenance.mjs &
maintenance=$!

echo "[frontend] Attente de Strapi…"
until node -e "fetch(process.env.STRAPI_URL+'/_health').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"; do
  sleep 3
done

echo "[frontend] Build du site (contenu lu dans Strapi)…"
pnpm build

# Libère le port pour le serveur du site
kill "$maintenance"
wait "$maintenance" 2>/dev/null || true

echo "[frontend] Démarrage du serveur"
exec node .next/standalone/frontend/server.js
