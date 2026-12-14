import path from "node:path";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const strapiUrl = new URL(process.env.STRAPI_URL ?? "http://localhost:1337");

const nextConfig: NextConfig = {
  // Serveur Node autonome (Docker-friendly) ; toutes les pages sont pré-rendues au build.
  output: "standalone",
  // Monorepo : le tracing doit remonter à la racine pour embarquer les dépendances pnpm.
  outputFileTracingRoot: path.join(import.meta.dirname, ".."),
  poweredByHeader: false,

  // Anciennes URL du site OMGG (omgg.fr redirige vers ce site en gardant le chemin) : pages
  // renommées en français et anciennes pages légales. Évaluées dans l'ordre, la première qui
  // correspond gagne. Les URL anglaises /en/games et /en/submit n'ont pas changé.
  async redirects() {
    return [
      { source: "/fr/games", destination: "/fr/jeux", permanent: true },
      { source: "/fr/games/:slug", destination: "/fr/jeux/:slug", permanent: true },
      { source: "/fr/submit", destination: "/fr/soumettre", permanent: true },
      { source: "/fr/site-policy/privacy", destination: "/fr/confidentialite", permanent: true },
      { source: "/en/site-policy/privacy", destination: "/en/privacy-policy", permanent: true },
      { source: "/fr/site-policy/:slug*", destination: "/fr/mentions-legales", permanent: true },
      { source: "/en/site-policy/:slug*", destination: "/en/legal-notice", permanent: true },
    ];
  },

  // Docker Desktop (Windows, macOS) : les modifications de fichiers du dépôt monté n'arrivent pas
  // toujours jusqu'au conteneur → scrutation périodique, activée par compose.yaml
  // (NEXT_WATCH_POLL_MS). Hors Docker : surveillance native, plus économe.
  ...(Number(process.env.NEXT_WATCH_POLL_MS) > 0
    ? { watchOptions: { pollIntervalMs: Number(process.env.NEXT_WATCH_POLL_MS) } }
    : {}),

  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,

  experimental: {
    // Mises à jour de Next.js assistées par agent : correctifs de sécurité uniquement
    agentUpgrade: "security",
    // 404 pour les URLs qui ne matchent aucune route (layout racine sous [locale]).
    globalNotFound: true,
    serverActions: {
      // Formulaire de soumission : 3 pièces jointes de 10 Mo max + marge multipart
      bodySizeLimit: "32mb",
    },
  },

  images: {
    // 90 : pour les portraits de l'équipe, petits à l'écran, où la compression se voit
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: strapiUrl.protocol.replace(":", "") as "http" | "https",
        hostname: strapiUrl.hostname,
        port: strapiUrl.port,
        pathname: "/uploads/**",
      },
      // Images de démonstration de la maquette (à retirer une fois les médias servis par Strapi)
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
    // Strapi sur localhost / réseau privé : autorisé en dev, et en prod si IMAGES_ALLOW_LOCAL_IP=true
    // (ex. Strapi joignable uniquement via un réseau Docker interne).
    dangerouslyAllowLocalIP:
      process.env.NODE_ENV !== "production" || process.env.IMAGES_ALLOW_LOCAL_IP === "true",
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
