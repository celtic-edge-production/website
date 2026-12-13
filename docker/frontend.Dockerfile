# Site Next.js en production (service `frontend` de compose.prod.yaml). Contexte : racine du dépôt.
#
# Le site est 100 % statique et son contenu est lu dans Strapi PENDANT `next build`. Or Strapi
# n'est joignable que sur le réseau interne de compose, pas pendant `docker build` : le build a
# donc lieu au démarrage du conteneur (docker/frontend-start.sh), puis le serveur standalone
# prend le relais. Les mises à jour de contenu passent ensuite par le webhook de revalidation.

FROM node:22-bookworm-slim AS base
WORKDIR /app
COPY package.json ./
RUN npm install -g "$(node -p "require('./package.json').packageManager.split('+')[0]")"

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY frontend/package.json frontend/
COPY backend/package.json backend/
RUN --mount=type=cache,id=celtic-edge-pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile --filter frontend --store-dir /pnpm/store

FROM base AS runtime
ENV NODE_ENV=production \
  NEXT_TELEMETRY_DISABLED=1 \
  PORT=3000 \
  HOSTNAME=0.0.0.0
COPY --from=deps --chown=node:node /app /app
COPY --chown=node:node frontend/ frontend/
COPY --chown=node:node docker/frontend-start.sh /usr/local/bin/frontend-start
COPY --chown=node:node docker/maintenance.mjs /usr/local/bin/maintenance.mjs
RUN chmod +x /usr/local/bin/frontend-start
USER node
WORKDIR /app/frontend
EXPOSE 3000
# Long délai de démarrage : le build du site (1 à 3 min) précède le serveur
HEALTHCHECK --interval=10s --timeout=5s --start-period=10m --retries=6 \
  CMD node -e "fetch('http://127.0.0.1:3000/fr').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"
CMD ["frontend-start"]
