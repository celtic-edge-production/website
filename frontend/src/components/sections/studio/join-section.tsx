import { getTranslations } from "next-intl/server";
import { Blade } from "@/components/brand/blade";
import { ArrowLink } from "@/components/shared/arrow-link";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function JoinSection() {
  const t = await getTranslations("StudioPage.join");

  return (
    <section className="relative overflow-hidden py-24 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_50%_50%,rgb(184_112_63/0.055)_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
        <Reveal>
          <div className="mb-6 flex justify-center">
            <Blade size={36} />
          </div>
          <h2 className="mb-5 font-display text-4xl text-parchment md:text-5xl">{t("title")}</h2>
          <p className="mx-auto mb-3 max-w-xl text-base leading-relaxed text-mist">
            {t("description")}
          </p>
          <p className="mx-auto mb-10 max-w-lg text-xs leading-relaxed text-mist/45">{t("note")}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Button asChild>
              <Link href="/contact">{t("cta")}</Link>
            </Button>
            <ArrowLink href="/blog" className="px-4 py-3">
              {t("secondaryCta")}
            </ArrowLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
