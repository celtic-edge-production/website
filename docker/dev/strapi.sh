#!/bin/sh
# Strapi en développement (service `strapi` de compose.yaml).
#
# Premier démarrage (volume `strapi_data` vide) : contenu de démonstration, compte admin et
# tokens du frontend sont créés automatiquement, puis Strapi démarre normalement.
set -e
cd /app/backend

MARKER=.tmp/.docker-initialized
TOKENS=/shared/frontend-tokens.env

if [ ! -f "$MARKER" ]; then
  echo "[strapi] Premier démarrage : import du contenu de démonstration (1 à 2 min)…"
  node scripts/seed.js
  echo "[strapi] Création du compte administrateur ${STRAPI_ADMIN_EMAIL}…"
  pnpm exec strapi admin:create-user \
    --email "$STRAPI_ADMIN_EMAIL" --password "$STRAPI_ADMIN_PASSWORD" \
    --firstname Admin --lastname "Celtic Edge" \
    || echo "[strapi] Compte administrateur déjà présent : ignoré."
  touch "$MARKER"
  rm -f "$TOKENS"
fi

# Tokens d'API du frontend (lecture + dépôt de projet), partagés via le volume `shared`
if [ ! -s "$TOKENS" ]; then
  echo "[strapi] Génération des tokens d'API du frontend…"
  node scripts/create-api-tokens.js --regenerate > /tmp/tokens.log
  grep -E '^STRAPI_(API|WRITE)_TOKEN=' /tmp/tokens.log > "$TOKENS.tmp"
  [ "$(wc -l < "$TOKENS.tmp")" -eq 2 ] || { cat /tmp/tokens.log; exit 1; }
  mv "$TOKENS.tmp" "$TOKENS"
fi

exec pnpm exec strapi develop
