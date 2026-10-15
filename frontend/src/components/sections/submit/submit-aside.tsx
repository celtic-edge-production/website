import { getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "@/components/brand/icons";
import { Panel, PanelTitle } from "@/components/shared/panel";
import { Link, withHash } from "@/i18n/navigation";

/** Colonne latérale de la page de soumission : critères, processus, accès FAQ. */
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
              <span className="flex size-5 shrink-0 items-center justify-center border border-teal/28 font-display text-[9px] text-teal chamfer-3">
                {i + 1}
              </span>
              <span className="text-xs leading-relaxed text-mist">{t(`steps.${key}`)}</span>
            </li>
          ))}
        </ol>
      </Panel>

      <Link
        href={withHash("/soumettre", "faq")}
        className="group flex w-full items-center justify-between gap-3 border border-teal/14 bg-teal/[0.025] p-4 text-left text-teal transition-colors chamfer-8"
      >
        <span>
          <span className="mb-0.5 block font-display text-[10px] tracking-[0.18em] text-teal/70 uppercase transition-colors group-hover:text-teal">
            {t("faqTitle")}
          </span>
          <span className="block text-[10px] text-mist/40">{t("faqDescription")}</span>
        </span>
        <ArrowRightIcon />
      </Link>
    </div>
  );
}
