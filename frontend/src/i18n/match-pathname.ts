import { routing, type AppLocale, type AppPathname } from "./routing";

type PathnameConfig = string | Partial<Record<AppLocale, string>>;

function templateFor(config: PathnameConfig, locale: AppLocale, fallback: string): string {
  return typeof config === "string" ? config : (config[locale] ?? fallback);
}

/**
 * Retrouve la route interne (clé de `routing.pathnames`) et ses paramètres à partir
 * d'une URL publique localisée, ex. `/en/games/projet-01` → `/jeux/[slug]`, `{ slug }`.
 * Utilisé par le sélecteur de langue pour produire l'URL traduite de la page courante.
 */
export function matchPathname(
  url: string,
): { locale: AppLocale; pathname: AppPathname; params: Record<string, string> } | null {
  const [, maybeLocale, ...rest] = url.split("?")[0]!.split("/");
  const locale = routing.locales.find((l) => l === maybeLocale);
  if (!locale) return null;
  const path = `/${rest.join("/")}`.replace(/\/$/, "") || "/";

  const entries = Object.entries(routing.pathnames) as [AppPathname, PathnameConfig][];
  for (const [internal, config] of entries) {
    // URL publique (/en/games/x) ou chemin interne réécrit par le proxy (/en/jeux/x, vu au prérendu)
    for (const template of new Set([templateFor(config, locale, internal), internal])) {
      const params = matchTemplate(template, path);
      if (params) return { locale, pathname: internal, params };
    }
  }
  return null;
}

function matchTemplate(template: string, path: string): Record<string, string> | null {
  const names: string[] = [];
  const pattern = template.replace(/\[([^\]]+)\]/g, (_, name: string) => {
    names.push(name);
    return "([^/]+)";
  });
  const match = new RegExp(`^${pattern}$`).exec(path);
  if (!match) return null;
  return Object.fromEntries(names.map((n, i) => [n, decodeURIComponent(match[i + 1]!)]));
}
