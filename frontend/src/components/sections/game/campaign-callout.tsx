import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ArrowRightIcon } from "@/components/brand/icons";
import { Panel } from "@/components/shared/panel";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { getCampaignPlatform } from "@/config/campaigns";

/** Bandeau de campagne de financement participatif (Gamefound, Kickstarter…). */
export async function CampaignCallout({ url }: { url: string }) {
  const t = await getTranslations("GamePage.campaign");
  const platform = getCampaignPlatform(url);

  return (
    <Reveal>
      <aside aria-label={t("label")}>
        <Panel
          chamfer={10}
          className="flex flex-col items-start gap-6 border-copper/40 p-6 sm:p-8 md:flex-row md:items-center"
        >
          {platform && (
            <Image src={platform.logo} alt="" className="size-12 shrink-0 object-contain" />
          )}
          <div className="flex-1">
            <h2 className="font-display text-2xl leading-tight text-parchment">{t("title")}</h2>
            <p className="mt-2 text-base leading-relaxed text-mist">{t("description")}</p>
          </div>
          <Button asChild className="w-full shrink-0 gap-3 md:w-auto">
            <a href={url} target="_blank" rel="noopener noreferrer">
              {platform ? t("cta", { platform: platform.name }) : t("ctaOther")}
              <ArrowRightIcon />
            </a>
          </Button>
        </Panel>
      </aside>
    </Reveal>
  );
}
