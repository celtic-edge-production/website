import Image from "next/image";
import * as rootParams from "next/root-params";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/shared/container";
import { Button } from "@/components/ui/button";
import { getGames, getHeroVideo } from "@/content";
import { unsplash } from "@/content/images";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { ParallaxLayer } from "./parallax-layer";

/** Hero plein écran de l'accueil. Animations d'entrée en CSS pur (visibles sans JS). */
export async function HomeHero() {
  const locale = (await rootParams.locale()) as AppLocale;
  const [t, games, video] = await Promise.all([
    getTranslations("HomePage.hero"),
    getGames(locale),
    getHeroVideo(locale),
  ]);
  // Jeu mis en avant : le premier du catalogue
  const game = games[0];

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
      {/* Vidéo choisie dans Strapi, par-dessus le puits de lumière (qui reste si animations réduites) */}
      {video && (
        <video
          src={video}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
          className="absolute inset-0 size-full object-cover brightness-40 saturate-75 motion-reduce:hidden"
        />
      )}
      <div className="absolute inset-0 bg-linear-to-b from-ink/85 via-ink/25 to-ink" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(127deg,transparent_26%,rgb(79_168_154/0.055)_44%,rgb(79_168_154/0.1)_50%,transparent_64%)]"
      />

      <Container className="relative z-10 pt-24 pb-20">
        <div className="max-w-3xl">
          <h1 className="mb-8 animate-fade-up font-display text-5xl leading-[0.9] text-parchment [animation-delay:0.35s] [text-shadow:0_0_70px_rgb(79_168_154/0.14)] sm:text-6xl md:text-7xl xl:text-[5.25rem]">
            {t.rich("title", {
              br: () => <br />,
              accent: (chunks) => <em className="text-teal not-italic">{chunks}</em>,
            })}
          </h1>
          <p className="mb-11 max-w-lg animate-fade-up text-base leading-relaxed text-mist [animation-delay:0.55s]">
            {t("description")}
          </p>
          <div className="flex animate-fade-up flex-wrap gap-4 [animation-delay:0.72s]">
            <Button asChild>
              <Link href="/soumettre">{t("primaryCta")}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link
                href={game ? { pathname: "/jeux/[slug]", params: { slug: game.slug } } : "/jeux"}
              >
                {game ? t("secondaryCta", { title: game.title }) : t("allCreations")}
              </Link>
            </Button>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute right-5 bottom-10 flex animate-fade-up items-center gap-2 [animation-delay:1s] sm:right-8"
        >
          <span className="font-display text-xs tracking-[0.35em] text-copper/78 uppercase">
            Scroll
          </span>
          {/* Une lueur descend le long du filet, fondue à ses deux bouts */}
          <div className="relative h-10 w-px overflow-hidden [mask-image:linear-gradient(transparent,black_30%,black_70%,transparent)]">
            <div className="absolute inset-0 bg-copper/20" />
            <div className="absolute inset-0 animate-scroll-cue bg-linear-to-b from-transparent via-copper to-transparent motion-reduce:animate-none" />
          </div>
        </div>
      </Container>
    </section>
  );
}
