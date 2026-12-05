import { getTranslations } from "next-intl/server";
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
              <span aria-hidden="true" className="mt-0.5 shrink-0 text-xs text-teal">
                ◈
              </span>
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
              <span className="flex size-5 shrink-0 items-center justify-center border-2 border-teal/28 font-display text-xs text-teal chamfer-3">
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
