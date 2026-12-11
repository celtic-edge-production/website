import { getTranslations } from "next-intl/server";
import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export async function PublishersCta() {
  const t = await getTranslations("PublishersPage.cta");

  return (
    <section className="relative overflow-hidden py-20 md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_50%_50%,rgb(79_168_154/0.055)_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-4xl px-5 text-center sm:px-8">
        <Reveal>
          <h2 className="mb-5 font-display text-4xl text-parchment md:text-5xl">{t("title")}</h2>
          <p className="mx-auto mb-10 max-w-xl text-base leading-relaxed text-mist">
            {t("description")}
          </p>
          <Button asChild>
            <Link href="/contact">{t("button")}</Link>
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
