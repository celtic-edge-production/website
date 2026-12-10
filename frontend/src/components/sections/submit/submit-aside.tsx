import { getTranslations } from "next-intl/server";
import { KnotBullet } from "@/components/brand/ornaments";
import { Panel, PanelTitle } from "@/components/shared/panel";

/** Colonne latérale de la page de soumission : critères et processus. */
export async function SubmitAside() {
  const t = await getTranslations("SubmitPage.aside");
  const criteria = ["identity", "universe", "commitment", "intent"] as const;
  const steps = ["submit", "review", "contact", "decide"] as const;

  return (
    <div className="space-y-4">
      <Panel className="p-6">
        <PanelTitle>{t("lookingFor")}</PanelTitle>
        <ul className="space-y-3">
          {criteria.map((key) => (
            <li key={key} className="flex items-start gap-2.5">
              <KnotBullet className="mt-0.5 size-4" />
              <span className="text-xs leading-relaxed text-mist">{t(`criteria.${key}`)}</span>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel className="p-6">
        <PanelTitle>{t("process")}</PanelTitle>
        <ol className="space-y-4">
          {steps.map((key, i) => (
            <li key={key} className="flex items-start gap-3">
              <span className="w-3 shrink-0 text-xs leading-relaxed font-bold text-copper tabular-nums">
                {i + 1}
              </span>
              <span className="text-xs leading-relaxed text-mist">{t(`steps.${key}`)}</span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  );
}
