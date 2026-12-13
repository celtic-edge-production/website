# Strapi en production (service `strapi` de compose.prod.yaml). Contexte de build : racine du dépôt.

FROM node:22-bookworm-slim AS base
WORKDIR /app
# pnpm à la version exacte du dépôt (`packageManager`) ; pas Corepack (incompatible pnpm 12 / Node 22)
COPY package.json ./
RUN npm install -g "$(node -p "require('./package.json').packageManager.split('+')[0]")"

# ─── Build : dépendances + panneau d'administration + compilation TypeScript ────────────────
FROM base AS build
# Repli de compilation des modules natifs sans binaire précompilé (better-sqlite3…)
RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ \
  && rm -rf /var/lib/apt/lists/*
COPY pnpm-lock.yaml pnpm-workspace.yaml ./
COPY backend/package.json backend/
COPY frontend/package.json frontend/
RUN --mount=type=cache,id=celtic-edge-pnpm,target=/pnpm/store \
  pnpm install --frozen-lockfile --filter backend --store-dir /pnpm/store
COPY backend/ backend/
ENV NODE_ENV=production
RUN pnpm --filter backend build

# ─── Exécution ──────────────────────────────────────────────────────────────────────────────
FROM base AS runtime
ENV NODE_ENV=production \
  STRAPI_TELEMETRY_DISABLED=true
# Dépendances complètes conservées : les scripts de maintenance (tokens, seed) en ont besoin
COPY --from=build --chown=node:node /app /app
RUN mkdir -p /app/backend/public/uploads && chown node:node /app/backend/public/uploads
USER node
WORKDIR /app/backend
EXPOSE 1337
HEALTHCHECK --interval=10s --timeout=5s --start-period=2m --retries=6 \
  CMD node -e "fetch('http://127.0.0.1:1337/_health').then(r=>process.exit(r.status===204?0:1),()=>process.exit(1))"
CMD ["pnpm", "exec", "strapi", "start"]
