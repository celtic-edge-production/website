#!/bin/sh
# Next.js en développement (service `frontend` de compose.yaml).
set -e
cd /app/frontend

# Tokens d'API créés par le service strapi au premier démarrage (volume `shared`)
TOKENS=/shared/frontend-tokens.env
until [ -s "$TOKENS" ]; do
  echo "[frontend] En attente des tokens Strapi…"
  sleep 3
done
set -a
. "$TOKENS"
set +a

exec pnpm exec next dev --hostname 0.0.0.0 --port 3000
