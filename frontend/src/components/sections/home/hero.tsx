import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Blade } from "@/components/brand/blade";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { unsplash } from "@/content/images";
import { Link } from "@/i18n/navigation";
import { ParallaxLayer } from "./parallax-layer";

/** Hero plein écran de l'accueil. Animations d'entrée en CSS pur (visibles sans JS). */
export async function HomeHero() {
  const t = await getTranslations("HomePage.hero");

  return (
    <section className="relative flex min-h-svh items-center overflow-hidden">
      <ParallaxLayer>
        <Image
          src={unsplash("photo-1761845086689-e90380bac227", 1920, 1080)}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover brightness-18 hue-rotate-155 saturate-65"
        />
      </ParallaxLayer>
      <div className="absolute inset-0 bg-linear-to-b from-ink/85 via-ink/25 to-ink" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(127deg,transparent_26%,rgb(79_168_154/0.055)_44%,rgb(79_168_154/0.1)_50%,transparent_64%)]"
      />

      <Container className="relative z-10 pt-24 pb-20">
        <div className="max-w-3xl">
          <div className="mb-8 flex animate-fade-up items-center gap-3 [animation-delay:0.15s]">
            <Blade size={11} />
            <span className="eyebrow tracking-[0.42em] text-copper">{t("eyebrow")}</span>
          </div>
          <h1 className="mb-8 animate-fade-up font-display text-5xl leading-[0.9] text-parchment [animation-delay:0.35s] [text-shadow:0_0_70px_rgb(79_168_154/0.14)] sm:text-6xl md:text-7xl xl:text-[5.25rem]">
            {t.rich("title", {
              br: () => <br />,
              accent: (chunks) => <em className="text-teal not-italic">{chunks}</em>,
            })}
          </h1>
          <p className="mb-11 max-w-lg animate-fade-up text-sm leading-relaxed text-mist [animation-delay:0.55s] md:text-base">
            {t("description")}
          </p>
          <div className="flex animate-fade-up flex-wrap gap-4 [animation-delay:0.72s]">
            <Button asChild>
              <Link href="/jeux">{t("primaryCta")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/soumettre">{t("secondaryCta")}</Link>
            </Button>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute right-5 bottom-10 flex animate-fade-up items-center gap-2 [animation-delay:1s] sm:right-8"
        >
          <span className="font-display text-[8px] tracking-[0.35em] text-copper/78 uppercase">
            Scroll
          </span>
          <div className="h-7 w-px bg-linear-to-b from-copper/72 to-transparent" />
        </div>
      </Container>
    </section>
  );
}
