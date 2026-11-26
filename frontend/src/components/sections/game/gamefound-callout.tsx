import Image from "next/image";
import { getTranslations } from "next-intl/server";
import gamefoundMark from "@/assets/brands/gamefound.png";
import { ArrowRightIcon } from "@/components/brand/icons";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { Button } from "@/components/ui/button";

/** Encart de campagne de financement participatif (Gamefound). */
export async function GamefoundCallout({ url }: { url: string }) {
  const t = await getTranslations("GamePage.gamefound");

  return (
    <Reveal>
      <aside
        aria-label={t("label")}
        className="relative overflow-hidden border-2 border-copper/42 bg-[linear-gradient(115deg,rgb(184_112_63/0.14),rgb(20_28_29/0.96)_42%,rgb(79_168_154/0.08))] px-5 py-7 chamfer-12 sm:px-10 sm:py-10"
      >
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 size-64 rounded-full bg-teal/12 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="relative mb-6 flex size-16 items-center justify-center border-2 border-teal/38 bg-[linear-gradient(145deg,rgb(79_168_154/0.15),rgb(13_19_20/0.78))] shadow-[inset_0_0_24px_rgb(79_168_154/0.08)] chamfer-12 sm:absolute sm:top-8 sm:right-10 sm:mb-0 sm:size-20"
        >
          <Image
            src={gamefoundMark}
            alt=""
            className="size-11 object-contain opacity-90 sm:size-14"
          />
        </div>
        <div className="relative flex justify-between gap-8 sm:min-h-52 sm:pr-28">
          <div className="max-w-3xl">
            <SectionHeading eyebrow={t("eyebrow")} title={t("title")} size="compact" />
            <p className="mt-4 max-w-xl text-base leading-relaxed text-mist">{t("description")}</p>
            <Button asChild className="mt-6 w-full gap-3 sm:w-auto">
              <a href={url} target="_blank" rel="noopener noreferrer">
                {t("cta")}
                <ArrowRightIcon />
              </a>
            </Button>
          </div>
        </div>
      </aside>
    </Reveal>
  );
}
