import { getFormatter, getTranslations } from "next-intl/server";
import { Panel } from "@/components/shared/panel";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";
import type { Game } from "@/content";
import { Link } from "@/i18n/navigation";

/** Infos techniques + kit presse. */
export async function GameDetails({ game }: { game: Game }) {
  const [t, tStatus, format] = await Promise.all([
    getTranslations("GamePage.details"),
    getTranslations("GameStatus"),
    getFormatter(),
  ]);
  const releaseDate = game.releaseDate
    ? format.dateTime(new Date(game.releaseDate), { dateStyle: "long" })
    : t("releaseDateTba");

  const rows: [string, string][] = [
    [t("platforms"), game.techInfo.platforms],
    [t("status"), tStatus(game.status)],
    [t("releaseDate"), releaseDate],
    [t("languages"), game.techInfo.languages],
    [t("developer"), game.techInfo.developer],
    [t("publisher"), game.techInfo.publisher],
  ];

  return (
    <section className="py-20 md:py-24">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionHeading eyebrow={t("eyebrow")} title={t("title")} />
          <dl className="mt-8 space-y-3">
            {rows
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} className="flex gap-4 border-b border-copper/10 py-3">
                  <dt className="w-36 shrink-0 font-display text-[10px] tracking-[0.18em] text-mist/50 uppercase">
                    {label}
                  </dt>
                  <dd className="text-sm text-parchment">{value}</dd>
                </div>
              ))}
          </dl>
        </Reveal>

        <Reveal delay={0.1}>
          <SectionHeading eyebrow={t("pressEyebrow")} title={t("pressTitle")} />
          <p className="mt-6 mb-6 text-sm leading-relaxed text-mist">{t("pressDescription")}</p>
          {!game.pressKitUrl && (
            <Panel chamfer={8} className="mb-6 border-copper/18 p-5">
              <p className="text-xs leading-relaxed text-mist/55">{t("pressSoon")}</p>
            </Panel>
          )}
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline">
              <Link href="/contact">{t("contactStudio")}</Link>
            </Button>
            {game.pressKitUrl ? (
              <Button asChild variant="ghost">
                <a href={game.pressKitUrl} download>
                  {t("downloadPressKit")}
                </a>
              </Button>
            ) : (
              <Button variant="ghost" disabled className="px-6 py-3 text-mist/55">
                {t("downloadPressKit")}
              </Button>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
