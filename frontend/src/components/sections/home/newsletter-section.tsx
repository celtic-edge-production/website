import { getTranslations } from "next-intl/server";
import { Blade } from "@/components/brand/blade";
import { NewsletterForm } from "@/components/forms/newsletter-form";
import { Reveal } from "@/components/shared/reveal";

export async function NewsletterSection() {
  const t = await getTranslations("HomePage.newsletter");

  return (
    <section className="relative overflow-hidden bg-surface py-24 md:py-32">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgb(79_168_154/0.055)_0%,transparent_100%)]"
      />
      <div className="relative mx-auto max-w-xl px-5 text-center sm:px-8">
        <Reveal>
          <div className="mb-6 flex justify-center">
            <Blade size={38} />
          </div>
          <h2 className="mb-3 font-display text-4xl text-parchment md:text-5xl">{t("title")}</h2>
          <p className="mx-auto mb-9 max-w-sm text-base leading-relaxed text-mist">
            {t("description")}
          </p>
        </Reveal>
        <Reveal delay={0.1}>
          <NewsletterForm variant="full" />
        </Reveal>
      </div>
    </section>
  );
}
