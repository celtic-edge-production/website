import { getTranslations } from "next-intl/server";
import { StatusPageView, type StatusKind } from "./status-page-view";

export type { StatusKind } from "./status-page-view";

/**
 * Page d'état système (404, 500, 403, maintenance) — version Server Component.
 * `action` remplace le bouton principal. Pour un composant client, utiliser `StatusPageView`.
 */
export async function StatusPage({ kind, action }: { kind: StatusKind; action?: React.ReactNode }) {
  const t = await getTranslations("Status");
  return (
    <StatusPageView
      kind={kind}
      action={action}
      texts={{
        eyebrow: t(`${kind}.eyebrow`),
        title: t(`${kind}.title`),
        description: t(`${kind}.description`),
        detail: t(`${kind}.detail`),
      }}
      common={{
        system: t("system"),
        home: t("home"),
        contact: t("contact"),
        games: t("games"),
        reference: t("reference"),
      }}
    />
  );
}
