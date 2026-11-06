# Image de développement (docker compose up) : Node + pnpm + outils de compilation.
# Le code n'est PAS copié : il est monté depuis le dépôt (modifications prises en compte à chaud).
FROM node:22-bookworm-slim

# Outils de compilation : repli si un module natif (better-sqlite3, sharp…) n'a pas de binaire
# précompilé téléchargeable. `setpriv` (util-linux) : passage à l'utilisateur `node`.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates python3 make g++ \
  && rm -rf /var/lib/apt/lists/*

# pnpm à la version exacte du dépôt (`packageManager`). Pas Corepack : celui livré avec Node 22
# ne sait pas lancer pnpm 12.
COPY package.json /tmp/package.json
RUN npm install -g "$(node -p "require('/tmp/package.json').packageManager.split('+')[0]")" \
  && rm /tmp/package.json

COPY docker/dev/entrypoint.sh /usr/local/bin/dev-entrypoint
RUN chmod +x /usr/local/bin/dev-entrypoint

WORKDIR /app
ENTRYPOINT ["dev-entrypoint"]
